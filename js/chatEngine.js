/**
 * chatEngine.js
 * Manages the conversational AI chatbot interface, rendering chat transcripts, highlighting
 * emotional keywords, and coordinating between the Local NLP Engine and the client-side Gemini API.
 */

class AuraBachChatEngine {
  constructor() {
    this.messagesContainer = document.getElementById('chat-messages');
    this.inputField = document.getElementById('chat-input-text');
    this.form = document.getElementById('chat-form');
    this.aiStatusText = document.querySelector('#ai-status span:last-child');
    this.aiStatusDot = document.querySelector('#ai-status .status-dot');

    this.conversationHistory = [];
    this.geminiApiKey = localStorage.getItem('aurabach_gemini_key') || null;
    
    // System prompt for Gemini API
    this.systemInstruction = `You are "AuraBach Guide", an empathetic, supportive mental wellness advisor specializing in Bach Flower remedies. 
Your objective is to listen to the user's emotional struggles, stress, anxiety, or transition phases with deep, compassionate active-listening.
Rules:
1. Speak in a warm, gentle, and therapeutic tone. 
2. Do not offer clinical medical advice. Bach remedies are for emotional harmony.
3. Validate their feelings.
4. Keep your responses concise (2-4 sentences max) to maintain a natural chat interface.
5. Do not explicitly prescribe remedies in every single sentence; instead, guide them to express more about their emotions, thoughts, and feelings.`;
  }

  /**
   * Initializes settings state and key bindings
   */
  init() {
    // If key exists, update UI
    if (this.geminiApiKey) {
      document.getElementById('input-api-key').value = this.geminiApiKey;
      this.updateAIStatus(true);
    } else {
      this.updateAIStatus(false);
    }
  }

  /**
   * Set and save Gemini API key
   */
  setApiKey(key) {
    if (key && key.trim() !== "") {
      this.geminiApiKey = key.trim();
      localStorage.setItem('aurabach_gemini_key', this.geminiApiKey);
      this.updateAIStatus(true);
      return true;
    } else {
      this.geminiApiKey = null;
      localStorage.removeItem('aurabach_gemini_key');
      this.updateAIStatus(false);
      return false;
    }
  }

  /**
   * Update the status bar indicator
   */
  updateAIStatus(hasKey) {
    if (hasKey) {
      this.aiStatusDot.className = 'status-dot dot-green';
      this.aiStatusText.innerText = 'Gemini 1.5 Flash AI Active';
    } else {
      this.aiStatusDot.className = 'status-dot dot-gold';
      this.aiStatusText.innerText = 'Local NLP Engine Active';
    }
  }

  /**
   * Appends a message to the chat transcript window
   */
  appendMessage(sender, text) {
    const messageNode = document.createElement('div');
    messageNode.className = `message ${sender === 'user' ? 'user-msg' : 'system-msg'} glass-card`;
    
    // Visual Highlight of key remedy words in user and system bubbles
    const highlightedText = this.highlightEmotionalKeywords(text);
    
    const avatarIcon = sender === 'user' ? 'user' : 'flower';
    const avatarSpin = sender !== 'user' ? 'spin-slow text-primary' : '';
    
    messageNode.innerHTML = `
      <div class="msg-avatar">
        <i data-lucide="${avatarIcon}" class="${avatarSpin}"></i>
      </div>
      <div class="msg-body">
        <p>${highlightedText}</p>
        <small class="msg-meta">${sender === 'user' ? 'You' : 'AuraBach Guide'} • ${this.getFormattedTime()}</small>
      </div>
    `;
    
    this.messagesContainer.appendChild(messageNode);
    lucide.createIcons();
    
    // Auto-scroll chat to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    // Save to tracking history
    this.conversationHistory.push({ sender, text });
  }

  /**
   * Displays or removes typing indicator bubble
   */
  toggleTypingIndicator(show) {
    const existing = document.getElementById('chat-typing-bubble');
    
    if (show && !existing) {
      const typingNode = document.createElement('div');
      typingNode.id = 'chat-typing-bubble';
      typingNode.className = 'message system-msg glass-card';
      typingNode.innerHTML = `
        <div class="msg-avatar">
          <i data-lucide="flower" class="spin-slow text-primary"></i>
        </div>
        <div class="msg-body" style="padding: 0.5rem 1rem;">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      `;
      this.messagesContainer.appendChild(typingNode);
      lucide.createIcons();
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    } else if (!show && existing) {
      existing.remove();
    }
  }

  /**
   * Extracts and concatenates all text sent by user
   */
  getConversationText() {
    return this.conversationHistory
      .filter(msg => msg.sender === 'user')
      .map(msg => msg.text)
      .join(" ");
  }

  /**
   * Clears the active chat transcript
   */
  clearChat() {
    this.conversationHistory = [];
    this.messagesContainer.innerHTML = `
      <div class="message system-msg glass-card">
        <div class="msg-avatar">
          <i data-lucide="flower" class="text-primary spin-slow"></i>
        </div>
        <div class="msg-body">
          <p>Session reset. Let's restart our emotional calibration. How can I help support you today?</p>
          <small class="msg-meta">AuraBach Guide • Just now</small>
        </div>
      </div>
    `;
    lucide.createIcons();
  }

  /**
   * Scans text and highlights matched emotional words corresponding to Bach remedies
   */
  highlightEmotionalKeywords(text) {
    if (!text) return "";
    
    // Pull all unique keywords from our remedy database
    let allKeywords = [];
    BACH_REMEDIES.forEach(rem => {
      allKeywords = allKeywords.concat(rem.keywords);
    });
    
    // Sort keywords by length descending so longer phrases get matched first
    allKeywords = [...new Set(allKeywords)].sort((a, b) => b.length - a.length);
    
    let processedText = text;
    
    // We only highlight top 5 keywords per message to avoid spamming styles
    let highlightCount = 0;
    
    for (let keyword of allKeywords) {
      if (highlightCount >= 5) break;
      
      // Safe regex matching for whole words or phrases
      const escapedK = keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(`\\b(${escapedK})\\b`, 'gi');
      
      if (regex.test(processedText)) {
        // Prevent highlighting inside already highlighted tags
        processedText = processedText.replace(regex, `<span class="keyword-highlight">$1</span>`);
        highlightCount++;
      }
    }
    
    return processedText;
  }

  /**
   * Orchestrates the counselor's reply based on selected mode
   */
  async getCounselorResponse(userMessage) {
    this.toggleTypingIndicator(true);
    
    let replyText = "";
    
    if (this.geminiApiKey) {
      // API Mode active
      replyText = await this.fetchGeminiResponse(userMessage);
    } else {
      // Local Canned Rules mode active
      replyText = await this.computeLocalResponse(userMessage);
    }
    
    this.toggleTypingIndicator(false);
    this.appendMessage('counselor', replyText);
  }

  /**
   * Fetch live response from client-side Google Gemini 1.5 Flash API
   */
  async fetchGeminiResponse(userMessage) {
    try {
      // Compile message thread
      const contents = [];
      
      // Inject system instructions as system message context
      contents.push({
        role: 'user',
        parts: [{ text: `SYSTEM INSTRUCTION: ${this.systemInstruction}\n\nUser Check-in: Let's begin the session.` }]
      });
      contents.push({
        role: 'model',
        parts: [{ text: "Hello! Welcome back to AuraBach. I am here to hold a safe, supportive space for you. How are you feeling right now? What is on your mind?" }]
      });

      // Append last few messages for rolling memory context
      const contextMessages = this.conversationHistory.slice(-6);
      contextMessages.forEach(msg => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });

      // Append current message
      contents.push({
        role: 'user',
        parts: [{ text: userMessage }]
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });

      if (!response.ok) {
        const err = await response.json();
        console.error("Gemini API Error details:", err);
        throw new Error(err.error?.message || "Gemini API rejected request");
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error("AuraBach AI: Gemini fetch failed, falling back to Local NLP.", error);
      return `[AI Connection Interrupted: Graceful Local Fallback Activated]\n\n${await this.computeLocalResponse(userMessage)}`;
    }
  }

  /**
   * Local rule-based sentiment counselor that provides highly relevant active-listening dialogues
   */
  async computeLocalResponse(userMessage) {
    // Delay slightly to simulate therapeutic contemplation
    await new Promise(resolve => setTimeout(resolve, 800));

    const msg = userMessage.toLowerCase();
    
    // Group Keyword Matching checks
    if (msg.includes("sleep") || msg.includes("insomnia") || msg.includes("night") || msg.includes("awake")) {
      return "Sleep issues are often the mind's way of showing unreleased tension. Do you find your head racing with repetitive, circular thoughts (which maps to White Chestnut), or is it the weight of today's unfinished tasks keeping you awake (maps to Elm)? Tell me more about what your mind is doing when you close your eyes.";
    }
    
    if (msg.includes("work") || msg.includes("stress") || msg.includes("overwhelm") || msg.includes("coping") || msg.includes("tasks")) {
      return "Feeling overwhelmed by our responsibilities is extremely common, especially when we feel we carry the entire load alone. Do you feel this is a temporary block of having too much on your plate (Elm), or are you pushing yourself past exhaustion because of a stubborn duty to not let anyone down (Oak)? Let's unpack that pressure.";
    }

    if (msg.includes("fear") || msg.includes("scared") || msg.includes("afraid") || msg.includes("anxious") || msg.includes("worry")) {
      return "Fears can be heavy companion. Sometimes they are very specific and known things like health, speaking, or heights (which Mimulus helps soothe), and other times they are vague, unexplained jitters of foreboding (where Aspen shines). Can you tell me if your anxiety has a clear name, or does it feel like an unseen cloud?";
    }

    if (msg.includes("sad") || msg.includes("depressed") || msg.includes("gloom") || msg.includes("crying") || msg.includes("hurt")) {
      return "Thank you for sharing that sadness with me. It takes courage to speak of our low cycles. Does this heavy gloom feel like it arrived suddenly out of nowhere like a dark cloud (Mustard), or does it stem from a specific discouragement or setback you experienced recently (Gentian)? I am here to listen.";
    }
    
    if (msg.includes("angry") || msg.includes("jealous") || msg.includes("hate") || msg.includes("bitter") || msg.includes("resent")) {
      return "Tension and friction are powerful signals. When irritation builds, it can express itself as sudden anger or jealousy (which Holly cools down), or it can fester as a quiet resentment that life is unfair (where Willow restores peace). What or who do you feel is triggering this friction?";
    }

    if (msg.includes("tired") || msg.includes("exhausted") || msg.includes("drained") || msg.includes("fatigue") || msg.includes("burnout")) {
      return "Complete exhaustion is your body demanding space to restore itself. Are you feeling physically and mentally spent after a long, intense period of effort (Olive), or is it more of a sluggish dread at the mere thought of starting your routine, even though you find energy once you begin (Hornbeam)? Share a bit about your rest.";
    }

    // Default empathetic active listening prompts
    const defaults = [
      "I hear you, and I appreciate you sharing that with me. Could you share what thoughts or feelings crop up in your body when you feel this way?",
      "That sounds like a complex space to navigate. When you experience this, do you tend to hide it behind a cheerful face to protect others (like Agrimony), or do you find yourself seeking others' advice because you doubt your own path (like Cerato)?",
      "Thank you for describing this. Dr. Bach believed that our emotional states are guideposts pointing to where we are out of harmony with our true nature. How does this current situation affect your relationships or peace of mind?",
      "I am listening carefully. Tell me a bit more about how long you've carried this emotional weight, and what a state of perfect balance would feel like for you right now."
    ];

    const randomIndex = Math.floor(Math.random() * defaults.length);
    return defaults[randomIndex];
  }

  /**
   * Helper utility to print clean, readable timestamps
   */
  getFormattedTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

// Global binding
window.AuraBachChatEngine = AuraBachChatEngine;
