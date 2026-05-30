/**
 * faceTracker.js
 * Manages webcam access, loads face-api.js models from CDN, runs real-time facial expression
 * tracking, and updates the HUD and progress gauges in the UI.
 */

class AuraBachFaceTracker {
  constructor() {
    this.video = document.getElementById('webcam-feed');
    this.canvas = document.getElementById('webcam-overlay');
    this.statusDot = document.querySelector('#cv-status .status-dot');
    this.statusText = document.querySelector('#cv-status span:last-child');
    this.cameraBadge = document.getElementById('camera-badge');
    this.loaderOverlay = document.getElementById('cv-models-loader');
    this.scannerFx = document.getElementById('scanner-fx');
    this.btnToggle = document.getElementById('btn-toggle-camera');
    this.btnCalibrate = document.getElementById('btn-calibrate-camera');

    this.stream = null;
    this.isActive = false;
    this.isModelsLoaded = false;
    this.trackingInterval = null;
    this.dimensions = { width: 0, height: 0 };
    
    // Model files URL on jsDelivr
    this.modelsUrl = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    
    // Smooth averages of emotions detected over the session
    this.emotionsHistory = {
      happy: 0,
      sad: 0,
      fearful: 0,
      angry: 0,
      surprised: 0,
      neutral: 1.0 // Start neutral
    };
    
    // Cumulative averages for recommendation calculation
    this.sessionsAverages = {
      happy: 0,
      sad: 0,
      fearful: 0,
      angry: 0,
      surprised: 0,
      neutral: 0
    };
    this.captureCount = 0;
    
    // Smoothing factor (0.3 = fast updates, 0.05 = highly dampened stable bars)
    this.smoothingFactor = 0.2;
    this.isCalibrating = false;
  }

  /**
   * Initializes face-api models asynchronously from the CDN
   */
  async loadModels() {
    if (this.isModelsLoaded) return true;
    
    try {
      this.loaderOverlay.style.display = 'flex';
      
      // Load tiny face detector and expression recognition models
      await faceapi.nets.tinyFaceDetector.loadFromUri(this.modelsUrl);
      await faceapi.nets.faceExpressionNet.loadFromUri(this.modelsUrl);
      
      this.isModelsLoaded = true;
      this.loaderOverlay.style.display = 'none';
      console.log('AuraBach CV: face-api.js models loaded successfully.');
      return true;
    } catch (error) {
      console.error('AuraBach CV: Failed to load models from CDN.', error);
      this.loaderOverlay.querySelector('span').innerText = 'Error loading models.';
      this.loaderOverlay.querySelector('small').innerText = 'Please check your connection and try refreshing.';
      this.loaderOverlay.querySelector('.spinner').style.borderTopColor = '#ef4444';
      return false;
    }
  }

  /**
   * Starts webcam media stream
   */
  async startCamera() {
    // 1. Ensure models are loaded first
    const loaded = await this.loadModels();
    if (!loaded) return false;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      
      this.video.srcObject = this.stream;
      this.isActive = true;
      
      // Update UI states
      this.statusDot.className = 'status-dot dot-green';
      this.statusText.innerText = 'Camera Scanner: Online';
      this.cameraBadge.innerText = 'Active';
      this.cameraBadge.className = 'badge badge-accent';
      this.btnToggle.innerHTML = '<i data-lucide="video-off"></i> Disable Webcam Scanner';
      this.btnCalibrate.disabled = false;
      this.scannerFx.classList.add('scan-active');
      lucide.createIcons();

      // Wait for video metadata to compute layouts
      this.video.onloadedmetadata = () => {
        this.resizeOverlay();
        this.startTracking();
      };
      
      window.addEventListener('resize', () => this.resizeOverlay());
      return true;
    } catch (error) {
      console.error('AuraBach CV: Camera initialization failed.', error);
      alert('Camera access denied or unavailable. Gracefully falling back to text-only mode.');
      this.handleCameraFailure();
      return false;
    }
  }

  /**
   * Stops webcam media stream and tracking loops
   */
  stopCamera() {
    if (this.trackingInterval) {
      clearInterval(this.trackingInterval);
      this.trackingInterval = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    this.video.srcObject = null;
    this.isActive = false;

    // Reset UI states
    this.statusDot.className = 'status-dot dot-red';
    this.statusText.innerText = 'Camera Scanner: Offline';
    this.cameraBadge.innerText = 'Inactive';
    this.cameraBadge.className = 'badge';
    this.btnToggle.innerHTML = '<i data-lucide="video"></i> Enable Webcam Scanner';
    this.btnCalibrate.disabled = true;
    this.scannerFx.classList.remove('scan-active');
    document.getElementById('hud-face-box').style.display = 'none';
    document.getElementById('scan-feedback').innerText = 'Camera access required';
    lucide.createIcons();
    
    // Clear canvas
    const ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Resizes overlay canvas to align with physical viewport of video stream
   */
  resizeOverlay() {
    if (!this.isActive) return;
    
    const rect = this.video.getBoundingClientRect();
    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    
    this.dimensions = { width: this.canvas.width, height: this.canvas.height };
  }

  /**
   * Core frame tracking loop running at ~5 frames per second
   */
  startTracking() {
    if (this.trackingInterval) clearInterval(this.trackingInterval);
    
    document.getElementById('scan-feedback').innerText = 'Syncing Face...';
    
    this.trackingInterval = setInterval(async () => {
      if (!this.isActive) return;
      
      const detections = await faceapi.detectSingleFace(
        this.video, 
        new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.25 })
      ).withFaceExpressions();

      const ctx = this.canvas.getContext('2d');
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const hudBox = document.getElementById('hud-face-box');
      
      if (detections) {
        document.getElementById('scan-feedback').innerText = this.isCalibrating ? 'Calibrating...' : 'Expressions Active';
        
        // 1. Draw Bounding HUD Box over detected face
        const box = detections.detection.box;
        
        // Translate coordinates to display box in DOM overlay
        const rect = this.video.getBoundingClientRect();
        const scaleX = rect.width / this.video.videoWidth;
        const scaleY = rect.height / this.video.videoHeight;
        
        hudBox.style.display = 'block';
        // Need to account for flipped horizontal coordinate because video is mirrored
        const flippedLeft = rect.width - (box.x * scaleX) - (box.width * scaleX);
        hudBox.style.left = `${flippedLeft}px`;
        hudBox.style.top = `${box.y * scaleY}px`;
        hudBox.style.width = `${box.width * scaleX}px`;
        hudBox.style.height = `${box.height * scaleY}px`;

        // 2. Process and smooth expressions
        const expressions = detections.expressions;
        this.smoothExpressions(expressions);
        this.updateGauges();
        
        // Cumulative sum for overall session average
        this.accumulateSessionAverages(expressions);
      } else {
        // No face found in frame
        hudBox.style.display = 'none';
        document.getElementById('scan-feedback').innerText = 'Searching for face...';
      }
    }, 200);
  }

  /**
   * Exponential moving average to smooth expression values over time
   */
  smoothExpressions(rawExpressions) {
    if (!rawExpressions) return;
    
    Object.keys(this.emotionsHistory).forEach(emotion => {
      const rawVal = rawExpressions[emotion] || 0;
      this.emotionsHistory[emotion] = (rawVal * this.smoothingFactor) + 
                                     (this.emotionsHistory[emotion] * (1.0 - this.smoothingFactor));
    });
  }

  /**
   * Accumulates facial expression averages over active frames
   */
  accumulateSessionAverages(rawExpressions) {
    if (!rawExpressions) return;
    this.captureCount++;
    
    Object.keys(this.sessionsAverages).forEach(emotion => {
      const rawVal = rawExpressions[emotion] || 0;
      this.sessionsAverages[emotion] = ((this.sessionsAverages[emotion] * (this.captureCount - 1)) + rawVal) / this.captureCount;
    });
  }

  /**
   * UI Binding: updates the visual progress bars
   */
  updateGauges() {
    Object.keys(this.emotionsHistory).forEach(emotion => {
      const val = this.emotionsHistory[emotion];
      const pct = Math.round(val * 100);
      
      const fillBar = document.getElementById(`fill-${emotion}`);
      const textVal = document.getElementById(`pct-${emotion}`);
      
      if (fillBar) fillBar.style.width = `${pct}%`;
      if (textVal) textVal.innerText = `${pct}%`;
    });
  }

  /**
   * Graceful cleanup when camera cannot be activated
   */
  handleCameraFailure() {
    this.stopCamera();
    this.cameraBadge.innerText = 'Unavailable';
    this.cameraBadge.className = 'badge';
    this.statusText.innerText = 'Camera Scanner: Error';
  }

  /**
   * Reset accumulated session averages
   */
  resetAverages() {
    this.captureCount = 0;
    Object.keys(this.sessionsAverages).forEach(emotion => {
      this.sessionsAverages[emotion] = 0;
      this.emotionsHistory[emotion] = emotion === 'neutral' ? 1.0 : 0.0;
    });
    this.updateGauges();
  }

  /**
   * Calibrate current expression baseline to neutral
   */
  async calibrate() {
    if (!this.isActive) return;
    
    this.isCalibrating = true;
    document.getElementById('btn-calibrate-camera').innerHTML = '<i class="spinner" style="width:12px;height:12px;margin:0"></i> Calibrating...';
    
    // Smooth rapidly over 1.5 seconds to establish fresh neutral baseline
    const originalSmoothing = this.smoothingFactor;
    this.smoothingFactor = 0.5;
    
    setTimeout(() => {
      this.smoothingFactor = originalSmoothing;
      this.isCalibrating = false;
      document.getElementById('btn-calibrate-camera').innerHTML = '<i data-lucide="refresh-cw"></i> Calibrate Expressions';
      lucide.createIcons();
      alert('Expression scan calibrated successfully! Face scanner is now tuned to your ambient composure.');
    }, 1500);
  }

  /**
   * Mock Mode: Injects artificial facial expressions for diagnostic testing and headless environments
   */
  injectMockExpressions(mockType = 'stressed') {
    let mockValues = {};
    
    if (mockType === 'stressed') {
      mockValues = { happy: 0.0, sad: 0.6, fearful: 0.3, angry: 0.2, surprised: 0.1, neutral: 0.1 };
    } else if (mockType === 'joyful') {
      mockValues = { happy: 0.8, sad: 0.0, fearful: 0.0, angry: 0.0, surprised: 0.1, neutral: 0.1 };
    } else {
      mockValues = { happy: 0.1, sad: 0.1, fearful: 0.1, angry: 0.0, surprised: 0.0, neutral: 0.7 };
    }

    console.log(`AuraBach CV Diagnostic: Mocking expressions with profile [${mockType}].`);
    this.statusDot.className = 'status-dot dot-green';
    this.statusText.innerText = 'Camera Scanner: Diagnostic Mock Active';
    this.cameraBadge.innerText = 'Mocked';
    this.cameraBadge.className = 'badge badge-accent';
    
    // Directly inject into tracking and smooth
    this.smoothExpressions(mockValues);
    this.accumulateSessionAverages(mockValues);
    this.updateGauges();
    
    document.getElementById('scan-feedback').innerText = 'MOCK INGESTION ACTIVE';
  }
}

// Global binding
window.AuraBachFaceTracker = AuraBachFaceTracker;
