/**
 * app.js
 * Main Orchestration Coordinator for AuraBach.
 * Glues together Chatbot, Web Camera Face-Tracking, and the Bach Flower Recommendation engine.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize core classes
  const faceTracker = new AuraBachFaceTracker();
  const chatEngine = new AuraBachChatEngine();
  
  chatEngine.init();

  // State Management
  let selectedRemedies = []; // Max 7 remedies in a bottle
  
  // Weights (Defaults to 60% text, 40% face)
  let weightText = 0.6;
  let weightFace = 0.4;

  // DOM Elements - Settings & Layout
  const btnToggleSettings = document.getElementById('btn-toggle-settings');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const drawerSettings = document.getElementById('settings-drawer');
  const btnSaveKey = document.getElementById('btn-save-api-key');
  const apiKeyInput = document.getElementById('input-api-key');
  const toggleKeyVisibility = document.getElementById('btn-toggle-api-key-visibility');
  const btnMockFace = document.getElementById('btn-mock-face');
  const btnResetSession = document.getElementById('btn-reset-session');
  
  // DOM Elements - Webcam controls
  const btnToggleCamera = document.getElementById('btn-toggle-camera');
  const btnCalibrateCamera = document.getElementById('btn-calibrate-camera');
  
  // DOM Elements - Chat controls
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input-text');
  const btnClearChat = document.getElementById('btn-clear-chat');
  const btnGenerateRecs = document.getElementById('btn-generate-recommendations');
  
  // DOM Elements - Results & Bottle Mixer
  const resultsDashboard = document.getElementById('results-dashboard');
  const remediesDeck = document.getElementById('remedies-deck-list');
  const moodSynthesisText = document.getElementById('mood-synthesis-text');
  const bottleRemedyCount = document.getElementById('bottle-remedy-count');
  const bottleItemsList = document.getElementById('bottle-items-list');
  const mixerEmptyState = document.getElementById('mixer-empty');
  const mixerInstructions = document.getElementById('mixer-instructions');
  const liquidLevel = document.getElementById('liquid-level');
  const liquidBubbles = document.getElementById('liquid-bubbles');
  const btnExportBlend = document.getElementById('btn-export-blend');
  const btnClearBlend = document.getElementById('btn-clear-blend');
  const btnScrollTop = document.getElementById('btn-scroll-top');

  // Sliders
  const sliderText = document.getElementById('slider-weight-text');
  const sliderFace = document.getElementById('slider-weight-face');
  const valText = document.getElementById('weight-text-val');
  const valFace = document.getElementById('weight-face-val');

  // Load Lucide Icons initially
  lucide.createIcons();

  // ==========================================
  // 1. EVENT BINDINGS: SETTINGS DRAWER & LIFE-CYCLE
  // ==========================================
  
  btnToggleSettings.addEventListener('click', () => {
    drawerSettings.classList.add('active');
  });

  btnCloseSettings.addEventListener('click', () => {
    drawerSettings.classList.remove('active');
  });

  // Save API Key
  btnSaveKey.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    const success = chatEngine.setApiKey(key);
    if (success) {
      alert("Google Gemini API Key successfully activated! AuraBach is now running in True AI Mode.");
      drawerSettings.classList.remove('active');
    } else {
      alert("API Key removed. Fallback to Local NLP Counselor active.");
    }
  });

  // Toggle API Key visibility
  toggleKeyVisibility.addEventListener('click', (e) => {
    e.preventDefault();
    const type = apiKeyInput.type === 'password' ? 'text' : 'password';
    apiKeyInput.type = type;
    toggleKeyVisibility.innerHTML = type === 'password' ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
    lucide.createIcons();
  });

  // Slider adjustments
  sliderText.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    sliderFace.value = 100 - val;
    valText.innerText = `${val}%`;
    valFace.innerText = `${100 - val}%`;
    weightText = val / 100;
    weightFace = (100 - val) / 100;
  });

  // Diagnostics: Mock expressions
  btnMockFace.addEventListener('click', () => {
    faceTracker.injectMockExpressions('stressed');
    alert("Mock emotional cues loaded into facial sensors! Neutral, Sad, and Fear bars updated. Click 'Analyze & Recommend' to verify results.");
    drawerSettings.classList.remove('active');
  });

  // Reset Session
  btnResetSession.addEventListener('click', () => {
    if (confirm("Reset current conversation, camera metrics, and recommendations?")) {
      chatEngine.clearChat();
      faceTracker.resetAverages();
      resetRecommendationsUI();
      drawerSettings.classList.remove('active');
    }
  });

  // ==========================================
  // 2. EVENT BINDINGS: WEBCAM FACE SCANNER
  // ==========================================
  
  btnToggleCamera.addEventListener('click', async () => {
    if (faceTracker.isActive) {
      faceTracker.stopCamera();
      sliderFace.disabled = true;
    } else {
      const active = await faceTracker.startCamera();
      if (active) {
        sliderFace.disabled = false;
      }
    }
  });

  btnCalibrateCamera.addEventListener('click', () => {
    faceTracker.calibrate();
  });

  // ==========================================
  // 3. EVENT BINDINGS: CHAT ACTIONS
  // ==========================================
  
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    if (!message) return;

    chatInput.value = "";
    chatEngine.appendMessage('user', message);
    
    // Auto scroll chat
    chatInput.focus();

    // Trigger counselor response
    await chatEngine.getCounselorResponse(message);
  });

  // Bind Enter key to submit textarea naturally, shift+enter for newline
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  btnClearChat.addEventListener('click', () => {
    if (confirm("Are you sure you want to clear the conversation?")) {
      chatEngine.clearChat();
    }
  });

  // Scroll back to top
  btnScrollTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ==========================================
  // 4. MAIN ACTION: DYNAMIC RECOMMENDATION GENERATION
  // ==========================================
  
  btnGenerateRecs.addEventListener('click', () => {
    // 1. Gather NLP text input
    const conversationText = chatEngine.getConversationText();
    
    // 2. Gather webcam analytics
    const hasWebcam = faceTracker.isActive || faceTracker.cameraBadge.innerText === 'Mocked';
    // Use the accumulated averages or fall back to live metrics
    const faceExpressions = faceTracker.sessionsAverages.happy > 0 ? 
                            faceTracker.sessionsAverages : 
                            faceTracker.emotionsHistory;

    // Ensure we have some inputs
    if (!conversationText && (!hasWebcam || faceTracker.sessionsAverages.sad === 0)) {
      alert("Please tell our Counselor how you're feeling first, or enable the face scanner to calculate a profile.");
      return;
    }

    // 3. Compute Remedy Matches!
    const matches = calculateRecommendations(conversationText, faceExpressions, hasWebcam);

    // 4. Display Results
    renderRecommendations(matches, faceExpressions, conversationText, hasWebcam);
    
    // 5. Scroll Smoothly to results section
    resultsDashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /**
   * Renders computed remedies deck in UI
   */
  function renderRecommendations(matches, faceExpressions, text, hasWebcam) {
    remediesDeck.innerHTML = "";
    
    if (matches.length === 0) {
      remediesDeck.innerHTML = `
        <div class="empty-state">
          <i data-lucide="help-circle" class="text-muted"></i>
          <p>No specific emotional patterns could be fully verified yet.</p>
          <p class="hint">Try detailing your feelings or concerns more specifically in the chat (e.g., mention terms like "exhausted", "racing mind", "worrying about others").</p>
        </div>
      `;
      lucide.createIcons();
      moodSynthesisText.innerText = "Insufficient inputs to compile a robust emotional profile. Elaborate in your chat session to map specific flower remedies.";
      return;
    }

    // 1. Generate Overall Mood Synthesis explanation
    generateMoodSynthesis(matches, faceExpressions, text, hasWebcam);

    // 2. Render Deck Cards
    matches.forEach(item => {
      const groupTheme = REMEDY_GROUPS[item.group];
      const isSelected = selectedRemedies.some(r => r.id === item.id);
      
      const card = document.createElement('div');
      card.className = `remedy-card glass-card`;
      card.dataset.remedyId = item.id;
      
      card.innerHTML = `
        <div class="remedy-card-main">
          <!-- Colorful indicator boundary -->
          <div class="remedy-badge-indicator" style="background-color: ${groupTheme.color};"></div>
          
          <div class="remedy-info">
            <div class="remedy-info-header">
              <h4>${item.name}</h4>
              <span class="remedy-group-tag" style="color: ${groupTheme.color}; border: 1px solid ${groupTheme.color}33;">
                ${groupTheme.name}
              </span>
            </div>
            <p class="remedy-catchphrase">"${item.catchphrase}"</p>
          </div>
          
          <div class="remedy-analytics">
            <div class="match-percentage-circle" style="border-color: ${groupTheme.color}; color: ${groupTheme.color}; box-shadow: 0 0 10px ${groupTheme.color}1a;">
              <span>${item.matchPercentage}%</span>
            </div>
            <button class="btn-add-to-blend" title="${isSelected ? 'Remove from Bottle' : 'Add to Bottle'}" data-remedy-id="${item.id}" style="${isSelected ? `background: ${groupTheme.color}; color: #fff; border-color: ${groupTheme.color};` : ''}">
              <i data-lucide="${isSelected ? 'check' : 'plus'}"></i>
            </button>
          </div>
        </div>
        
        <!-- Expanded details revealed on click -->
        <div class="remedy-card-details">
          <div class="details-section-label">Remedy Description</div>
          <p class="details-description">${item.description}</p>
          
          <div class="details-section-label">Why it matches you</div>
          <div class="details-fusion">
            <i data-lucide="shield-alert" style="width: 14px; height: 14px; display: inline; margin-right: 4px; vertical-align: middle;"></i>
            ${item.fusionExplanation}
          </div>
        </div>
      `;

      // Event listener to expand card (clicks outside button/percent circle expand the card)
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-add-to-blend') || e.target.closest('.match-percentage-circle')) return;
        
        // Collapse all others
        document.querySelectorAll('.remedy-card').forEach(c => {
          if (c !== card) c.classList.remove('expanded');
        });
        
        card.classList.toggle('expanded');
      });

      // Event listener for + button to add to custom mixture bottle
      const btnAdd = card.querySelector('.btn-add-to-blend');
      btnAdd.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleRemedyInBlend(item);
      });

      remediesDeck.appendChild(card);
    });

    lucide.createIcons();
  }

  /**
   * Generates a supportive, professional synthesis combining NLP and facial signals
   */
  function generateMoodSynthesis(matches, faceExpressions, text, hasWebcam) {
    const topMatch = matches[0];
    
    // Compile dominant facial cues if camera was used
    let facialSummary = "";
    if (hasWebcam && faceExpressions) {
      const sortedEmotions = Object.entries(faceExpressions)
        .filter(([emotion]) => emotion !== "neutral")
        .sort((a, b) => b[1] - a[1]);
      
      const dominantFace = sortedEmotions[0];
      if (dominantFace && dominantFace[1] > 0.2) {
        if (dominantFace[0] === 'sad') {
          facialSummary = "Your facial metrics registered deep micro-expressions of fatigue or despondency.";
        } else if (dominantFace[0] === 'fearful') {
          facialSummary = "We scanned subtle facial markers representing mild worry or underlying vulnerability.";
        } else if (dominantFace[0] === 'angry') {
          facialSummary = "Scanner sensors captured tension peaks in your brow, representing stress or irritation.";
        } else if (dominantFace[0] === 'happy') {
          facialSummary = "Your expressions showed cheerful warmth, indicating a resilient positive buffer.";
        }
      }
    }

    // Compile matching patterns
    let synthesis = "";
    if (topMatch.matchPercentage > 75) {
      synthesis = `**Critical Resonance Detected**: Our multi-modal engine identified a strong emotional marker matching **${topMatch.name}** (${topMatch.matchPercentage}% match). ${topMatch.catchphrase}. ${facialSummary} We recommend formulating an AuraBach custom blend incorporating this essence to help restore harmony.`;
    } else if (topMatch.matchPercentage > 45) {
      synthesis = `**Mild Emotional Imbalance**: We've detected active markers reflecting transitional stress or uncertainty, centered heavily on **${topMatch.name}** (${topMatch.matchPercentage}% match). ${facialSummary} Blending this essence with supportive remedies will help bring focus and clarity back to your present schedule.`;
    } else {
      synthesis = "Your emotional signals remain fairly balanced. Formulating a light restorative mixture using our top matching essences can serve as a supportive buffer for your everyday resilience.";
    }

    // Parse markdown styling lightly
    moodSynthesisText.innerHTML = synthesis
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
  }

  /**
   * Resets the entire recommendation HUD
   */
  function resetRecommendationsUI() {
    remediesDeck.innerHTML = `
      <div class="empty-state">
        <i data-lucide="heart-handshake" class="text-muted"></i>
        <p>Share your emotional state in the chat to discover matching flower remedies.</p>
      </div>
    `;
    moodSynthesisText.innerText = "Engage in conversation and share your feelings to compile your custom Bach Flower profile. Combined camera inputs and conversation mapping will appear here.";
    selectedRemedies = [];
    updateBottleMixerUI();
    lucide.createIcons();
  }

  // ==========================================
  // 5. CUSTOM BLEND MIXER & BOTTLE BUILDER
  // ==========================================

  function toggleRemedyInBlend(remedy) {
    const index = selectedRemedies.findIndex(r => r.id === remedy.id);
    
    if (index > -1) {
      // Remove
      selectedRemedies.splice(index, 1);
      console.log(`AuraBach Blend: Removed [${remedy.name}] from custom bottle.`);
    } else {
      // Add (Check limits)
      if (selectedRemedies.length >= 7) {
        alert("A custom Bach Flower bottle can hold a maximum of 7 remedies to prevent emotional dilution! Please remove a remedy before adding a new one.");
        return;
      }
      selectedRemedies.push(remedy);
      console.log(`AuraBach Blend: Added [${remedy.name}] to custom bottle.`);
    }

    // Update both UI elements
    updateBottleMixerUI();
    
    // Update the + buttons inside cards
    const cards = document.querySelectorAll('.remedy-card');
    cards.forEach(card => {
      if (card.dataset.remedyId === remedy.id) {
        const btn = card.querySelector('.btn-add-to-blend');
        const isSelected = selectedRemedies.some(r => r.id === remedy.id);
        const groupColor = REMEDY_GROUPS[remedy.group].color;
        
        btn.innerHTML = `<i data-lucide="${isSelected ? 'check' : 'plus'}"></i>`;
        btn.style.background = isSelected ? groupColor : '';
        btn.style.color = isSelected ? '#fff' : '';
        btn.style.borderColor = isSelected ? groupColor : '';
      }
    });

    lucide.createIcons();
  }

  /**
   * Refreshes the custom bottle visualization and list details
   */
  function updateBottleMixerUI() {
    const count = selectedRemedies.length;
    bottleRemedyCount.innerText = `${count} / 7 Remedies`;
    
    // 1. Dynamic liquid animation level: rises 10% per item up to 75%
    const heightPercentage = count > 0 ? (count / 7) * 75 : 0;
    liquidLevel.style.height = `${heightPercentage}%`;

    // 2. Liquid bubbles animation
    liquidBubbles.innerHTML = "";
    if (count > 0) {
      // Spawn floating glass bubbles based on counts
      for (let i = 0; i < count * 3; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        
        // Randomize bubble positions & animations
        bubble.style.left = `${Math.random() * 90}%`;
        bubble.style.width = `${Math.random() * 6 + 3}px`;
        bubble.style.height = bubble.style.width;
        bubble.style.animationDelay = `${Math.random() * 4}s`;
        bubble.style.animationDuration = `${Math.random() * 3 + 2}s`;
        
        liquidBubbles.appendChild(bubble);
      }
      
      // Animate color wave based on dominant remedy group
      const dominantGroup = selectedRemedies[0]?.group || 'FEAR';
      const colorHex = REMEDY_GROUPS[dominantGroup]?.color || 'var(--primary)';
      liquidLevel.style.background = `linear-gradient(0deg, ${colorHex}b3 0%, ${colorHex}66 100%)`;
      liquidLevel.style.boxShadow = `inset 0 0 20px ${colorHex}66`;
    }

    // 3. Render items checklist in panel
    if (count === 0) {
      mixerEmptyState.style.display = 'block';
      bottleItemsList.style.display = 'none';
      mixerInstructions.style.display = 'none';
    } else {
      mixerEmptyState.style.display = 'none';
      bottleItemsList.style.display = 'flex';
      mixerInstructions.style.display = 'block';
      
      bottleItemsList.innerHTML = "";
      selectedRemedies.forEach(rem => {
        const groupColor = REMEDY_GROUPS[rem.group].color;
        
        const itemNode = document.createElement('li');
        itemNode.className = 'mixer-item';
        itemNode.innerHTML = `
          <div class="mixer-item-label">
            <span class="mixer-dot" style="background-color: ${groupColor}; box-shadow: 0 0 6px ${groupColor};"></span>
            <span><b>${rem.name}</b> <small class="text-secondary">(${REMEDY_GROUPS[rem.group].name})</small></span>
          </div>
          <button class="btn-remove-item" title="Remove">&times;</button>
        `;
        
        // Removal event listener
        itemNode.querySelector('.btn-remove-item').addEventListener('click', () => {
          toggleRemedyInBlend(rem);
        });
        
        bottleItemsList.appendChild(itemNode);
      });
    }

    // Date tag updates
    const now = new Date();
    document.getElementById('bottle-date').innerText = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' });
  }

  // Export Blend card details
  btnExportBlend.addEventListener('click', () => {
    if (selectedRemedies.length === 0) return;
    
    // Compile content
    let recipeText = `======================================\n`;
    recipeText += `     AURABACH PERSONALIZED ESSENCE RECIPE     \n`;
    recipeText += `     Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n`;
    recipeText += `======================================\n\n`;
    recipeText += `Your Customized Bottle Blend contains (${selectedRemedies.length}/7 remedies):\n\n`;
    
    selectedRemedies.forEach((rem, idx) => {
      recipeText += `${idx + 1}. ${rem.name} - ${rem.catchphrase}\n`;
      recipeText += `   Group: ${REMEDY_GROUPS[rem.group].name}\n`;
      recipeText += `   Why: ${rem.description.slice(0, 100)}...\n\n`;
    });
    
    recipeText += `--------------------------------------\n`;
    recipeText += `DOSAGE INSTRUCTIONS:\n`;
    recipeText += `Take 4 drops of your custom AuraBach Blend directly on your tongue,\n`;
    recipeText += `or dilute into a glass of pure water. Repeat 4 times daily,\n`;
    recipeText += `especially in the morning, before meals, and before bedtime,\n`;
    recipeText += `or as needed during emotional spikes.\n\n`;
    recipeText += `Stay Balanced & Harmonious!\n`;
    recipeText += `======================================`;

    // Trigger file download in browser
    const blob = new Blob([recipeText], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `aurabach-remedy-blend-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log("AuraBach: Saved customized recipe card successfully.");
  });

  btnClearBlend.addEventListener('click', () => {
    if (confirm("Empty your customized bottle?")) {
      // Clear array
      selectedRemedies = [];
      updateBottleMixerUI();
      
      // Update deck + icons
      const cards = document.querySelectorAll('.remedy-card');
      cards.forEach(card => {
        const btn = card.querySelector('.btn-add-to-blend');
        btn.innerHTML = `<i data-lucide="plus"></i>`;
        btn.style.background = '';
        btn.style.color = '';
        btn.style.borderColor = '';
      });
      
      lucide.createIcons();
    }
  });
});
