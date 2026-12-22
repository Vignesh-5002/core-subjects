import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Send, Sparkles, User, Key, Settings, Loader2, RefreshCw, AlertCircle, X } from 'lucide-react';

export default function AIAssistant({ activeTopic, activeSubject, isOpen = false, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('Student');
  const [isConfigured, setIsConfigured] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const messagesEndRef = useRef(null);

  // Load configuration from localStorage on mount
  useEffect(() => {
    const envKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    console.log("Vite Gemini API Key loaded:", envKey ? "Yes (starts with " + envKey.substring(0, 10) + ")" : "No");
    if (envKey) {
      localStorage.setItem('gemini_api_key', envKey);
    }
    const savedKey = envKey || localStorage.getItem('gemini_api_key') || '';
    const savedName = localStorage.getItem('user_name') || 'Student';
    const savedRole = localStorage.getItem('user_role') || 'Student';

    if (savedKey) {
      setApiKey(savedKey);
      setUserName(savedName === 'Student' ? '' : savedName);
      setUserRole(savedRole);
      setIsConfigured(true);

      // Initialize with welcome message
      setMessages([
        {
          role: 'ai',
          text: `Hi ${savedName || 'there'}! I am your AI Study Assistant. I am ready to help you with **${activeTopic ? activeTopic.title : 'Computer Science core concepts'}**. Ask me anything, or choose a suggestion below!`
        }
      ]);
    } else {
      setIsConfigured(false);
    }
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Update welcome message context when active topic changes
  useEffect(() => {
    if (isConfigured && messages.length > 0) {
      const topicContextText = activeTopic
        ? `I see you are studying **${activeTopic.title}** right now. How can I assist you with this specific topic? I can give real-world analogies, code explanation, or mock interview questions.`
        : `What core CS subject (Computer Networks, DBMS, OS, or Java OOPs) would you like to explore today?`;

      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: topicContextText
        }
      ]);
    }
  }, [activeTopic]);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setErrorMsg('API Key is required.');
      return;
    }

    localStorage.setItem('gemini_api_key', apiKey.trim());
    localStorage.setItem('user_name', userName.trim());
    localStorage.setItem('user_role', userRole);

    setIsConfigured(true);
    setShowSettings(false);
    setErrorMsg('');

    setMessages([
      {
        role: 'ai',
        text: `Configured successfully! Hi ${userName || 'there'}, I am ready to help you learn. Ask me any questions about Computer Networks, Operating Systems, DBMS, or Object Oriented Programming in Java!`
      }
    ]);
  };

  const handleClearConfig = () => {
    localStorage.removeItem('gemini_api_key');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_role');
    setApiKey('');
    setUserName('');
    setUserRole('Student');
    setIsConfigured(false);
    setMessages([]);
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    // Add user message
    const newMessages = [...messages, { role: 'user', text: query }];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setIsLoading(true);
    setErrorMsg('');

    const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"];
    let lastError = null;
    let responseText = "";
    let success = false;

    // Assemble system context
    const contextPrompt = `You are an expert computer science tutor helping a user with their core subjects studies.
User Details:
- Name: ${userName || 'User'}
- Learning Persona/Role: ${userRole}

Current Application Context:
- Current Subject: ${activeSubject || 'None selected'}
- Active Topic: ${activeTopic ? activeTopic.title : 'None selected'}
- Active Topic Summary: ${activeTopic ? activeTopic.summary : 'None'}
- Active Topic Details: ${activeTopic ? activeTopic.details : 'None'}

Please tailor your response specifically to help the user. If they ask questions related to the active topic, explain it clearly using real-world analogies, concise bullet points, and clean syntax-highlighted code if applicable. Keep explanations professional, friendly, and structured. Use Markdown for styling.

User Question:
${query}`;

    // Initialize the Gemini API client
    const genAI = new GoogleGenerativeAI(apiKey);

    for (const modelName of modelsToTry) {
      let attempts = 2; // Try each model up to 2 times in case of transient 503s
      while (attempts > 0) {
        try {
          console.log(`Attempting generateContent with model: ${modelName} (${attempts} attempts remaining)`);
          const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
              temperature: 0.7,
              topP: 0.95,
              maxOutputTokens: 1024,
            }
          });

          const result = await model.generateContent(contextPrompt);
          responseText = await result.response.text();
          success = true;
          break; // Exit attempts loop on success
        } catch (err) {
          lastError = err;
          console.warn(`Model ${modelName} failed:`, err.message || err);

          // Check if error is transient (e.g. 503, 429, fetch error) to retry or try next model
          const errStr = (err.message || "").toLowerCase();
          const isTransient = errStr.includes("503") || errStr.includes("429") || errStr.includes("fetch") || errStr.includes("demand");

          if (isTransient && attempts > 1) {
            // Wait for 1 second before retrying this model
            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts--;
          } else {
            // Non-transient or no attempts left, proceed to next model
            break;
          }
        }
      }
      if (success) break; // Exit models loop on success
    }

    if (success) {
      setMessages(prev => [...prev, { role: 'ai', text: responseText }]);
    } else {
      console.error("All Gemini API models failed.", lastError);
      setErrorMsg(lastError.message || 'Failed to get answer from Gemini. Verify your API Key.');
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: `⚠️ **Error calling Gemini API**: ${lastError.message || 'Please verify that your API key is correct and you have an active network connection.'}`
        }
      ]);
    }

    setIsLoading(false);
  };

  const handleSuggestionClick = (suggestion) => {
    if (!activeTopic) {
      handleSend(suggestion);
      return;
    }

    let query = '';
    if (suggestion === 'Explain Simply') {
      query = `Can you explain the topic "${activeTopic.title}" using a very simple, real-world analogy that even a non-programmer would understand?`;
    } else if (suggestion === 'Interview Question') {
      query = `Give me one challenging technical interview question about "${activeTopic.title}" (preferably asked at top companies) along with its answer.`;
    } else if (suggestion === 'Mnemonic / Cheat') {
      query = `Provide a memory trick, mnemonic device, or a 3-bullet cheat sheet to help me easily remember the key details of "${activeTopic.title}".`;
    } else {
      query = suggestion;
    }

    handleSend(query);
  };

  // If not configured, show the entry configuration form
  if (!isConfigured || showSettings) {
    return (
      <aside className={`glass-panel glass-panel-right assistant-setup-panel ${isOpen ? 'drawer-open' : ''}`}>
        <div className="assistant-setup-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles style={{ color: '#a78bfa' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>AI Assistant Setup</h2>
          </div>
          {onClose && (
            <button
              type="button"
              className="btn btn-secondary btn-icon drawer-close-btn"
              onClick={onClose}
              aria-label="Close AI Assistant"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          To enable personalized explanations, interactive mock interviews, and cheat-sheet generation, enter your Gemini API Key and basic details.
        </p>

        <form onSubmit={handleSaveConfig} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'hsl(var(--text-secondary))', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              <User size={12} style={{ marginRight: '0.2rem' }} /> Your Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              className="form-input"
              value={userName}
              onChange={e => setUserName(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'hsl(var(--text-secondary))', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              Role / Goal
            </label>
            <select
              className="form-input"
              value={userRole}
              onChange={e => setUserRole(e.target.value)}
              style={{ appearance: 'none', background: 'rgba(0,0,0,0.2) url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%23a1a1aa\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e") no-repeat right 0.75rem center/1.25rem' }}
            >
              <option value="Student">CS University Student</option>
              <option value="Job Seeker">Software Job Interview Prep</option>
              <option value="Professional">Developer (Quick Cheat Sheet Reference)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'hsl(var(--text-secondary))', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              <Key size={12} style={{ marginRight: '0.2rem' }} /> Gemini API Key
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              className="form-input"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              required
            />
            <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))', marginTop: '0.25rem', display: 'block' }}>
              Key is stored locally in your browser. Get a free key at Google AI Studio.
            </span>
          </div>

          {errorMsg && (
            <div style={{ color: 'hsl(var(--danger))', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <AlertCircle size={14} /> {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Save & Activate
            </button>
            {showSettings && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowSettings(false)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {isConfigured && (
          <button
            onClick={handleClearConfig}
            style={{
              marginTop: '2rem',
              color: 'hsl(var(--danger))',
              fontSize: '0.8rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              textDecoration: 'underline',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              justifyContent: 'center',
              width: '100%'
            }}
          >
            <RefreshCw size={12} /> Clear saved API key & details
          </button>
        )}
      </aside>
    );
  }

  // Active assistant panel
  return (
    <aside className={`glass-panel glass-panel-right ${isOpen ? 'drawer-open' : ''}`}>
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: '#a78bfa', flexShrink: 0 }} />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800 }}>Study Assistant</h3>
            <span style={{ fontSize: '0.7rem', color: '#10b981' }}>● Gemini Connected</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            className="btn btn-secondary btn-icon"
            onClick={() => setShowSettings(true)}
            title="AI Assistant Settings"
            aria-label="AI Assistant Settings"
          >
            <Settings size={15} />
          </button>
          {onClose && (
            <button
              type="button"
              className="btn btn-secondary btn-icon drawer-close-btn"
              onClick={onClose}
              aria-label="Close AI Assistant"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role === 'user' ? 'user' : 'ai'}`}>
            <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              {msg.role === 'user' ? 'You' : 'Gemini'}
            </span>
            <div
              className="message-bubble"
              style={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}
            >
              {/* Parse headers and simple marks for clean response layout */}
              {msg.text.split('\n').map((line, lIdx) => {
                if (line.startsWith('### ')) {
                  return <h4 key={lIdx} style={{ fontSize: '0.95rem', color: '#fff', marginTop: '0.5rem', marginBottom: '0.25rem' }}>{line.replace('### ', '')}</h4>;
                }
                if (line.startsWith('**') && line.endsWith('**')) {
                  return <strong key={lIdx} style={{ display: 'block', color: '#fff', margin: '0.2rem 0' }}>{line.replace(/\*\*/g, '')}</strong>;
                }
                return <p key={lIdx} style={{ fontSize: '0.85rem', color: msg.role === 'user' ? '#fff' : 'hsl(var(--text-secondary))', marginBottom: '0.2rem', lineHeight: 1.4 }}>{line}</p>;
              })}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="chat-message ai">
            <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-muted))' }}>Gemini</span>
            <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'hsl(var(--border-color))' }}>
              <Loader2 size={16} className="animate-spin" style={{ animation: 'spin 1s linear infinite', color: '#a78bfa' }} />
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>Formulating study response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {/* Suggestion Chips */}
        <div className="suggestions-grid">
          <button className="suggestion-chip" onClick={() => handleSuggestionClick('Explain Simply')}>
            💡 Explain Simply
          </button>
          <button className="suggestion-chip" onClick={() => handleSuggestionClick('Interview Question')}>
            📝 Interview Question
          </button>
          <button className="suggestion-chip" onClick={() => handleSuggestionClick('Mnemonic / Cheat')}>
            🧠 Remember Trick
          </button>
        </div>

        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input
            type="text"
            className="form-input"
            placeholder={activeTopic ? `Ask about ${activeTopic.title}...` : "Ask a study query..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0.5rem 0.9rem' }}
            disabled={isLoading || !input.trim()}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </aside>
  );
}
