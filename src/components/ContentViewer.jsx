import React, { useState, useEffect } from 'react';
import { ExternalLink, CheckCircle, Code, Award, Lightbulb, Play, AlertCircle, BookOpen, Sparkles } from 'lucide-react';

export default function ContentViewer({
  subjectId,
  subject,
  topic,
  onToggleComplete,
  isCompleted
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Reset states when active topic changes
  useEffect(() => {
    setSelectedOption(null);
    setQuizSubmitted(false);
    setShowExplanation(false);
    setCopySuccess(false);
  }, [topic]);

  if (!topic) {
    return (
      <div className="content-area animate-fade-in" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <GraduationCapIllustration />
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem', background: 'linear-gradient(to right, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Welcome to CS Fundamentals Hub
        </h1>
        <p style={{ maxWidth: '500px', margin: '0 auto' }}>
          Select a subject and sub-topic from the left sidebar to start learning. Test your knowledge with quick quizzes, use the code playground, and ask the AI Study Assistant for deep clarifications.
        </p>
      </div>
    );
  }

  // Simple custom parser for basic markdown elements in details
  const renderDetails = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h2 key={idx} style={{ fontSize: '1.25rem', marginTop: '1.5rem', marginBottom: '0.75rem', color: '#fff' }}>{line.replace('### ', '')}</h2>;
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={idx} style={{ marginLeft: '1.5rem', marginBottom: '0.4rem', color: 'hsl(var(--text-secondary))' }}>{line.substring(2)}</li>;
      }
      if (line.match(/^\d+\.\s/)) {
        return <li key={idx} style={{ marginLeft: '1.5rem', marginBottom: '0.4rem', color: 'hsl(var(--text-secondary))' }}>{line.replace(/^\d+\.\s/, '')}</li>;
      }
      if (line.trim() === '') {
        return <div key={idx} style={{ height: '0.5rem' }} />;
      }
      // Parse bold **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      if (line.match(boldRegex)) {
        const parts = line.split(boldRegex);
        return (
          <p key={idx} style={{ marginBottom: '0.75rem' }}>
            {parts.map((part, i) => i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{part}</strong> : part)}
          </p>
        );
      }
      // Parse inline code \`code\`
      const codeRegex = /`(.*?)`/g;
      if (line.match(codeRegex)) {
        const parts = line.split(codeRegex);
        return (
          <p key={idx} style={{ marginBottom: '0.75rem' }}>
            {parts.map((part, i) => i % 2 === 1 ? <code key={i} style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.3rem', borderRadius: '4px', color: '#60a5fa' }}>{part}</code> : part)}
          </p>
        );
      }
      return <p key={idx} style={{ marginBottom: '0.75rem' }}>{line}</p>;
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(topic?.codeSnippet || '');
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleQuizSubmit = () => {
    if (selectedOption === null) return;
    setQuizSubmitted(true);
    setShowExplanation(true);
  };

  // If the topic does not have pre-authored details, render a GFG link card
  if (!topic.details) {
    return (
      <div className="content-area animate-fade-in">
        {/* Top Navigation / Breadcrumb */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <span style={{ color: 'hsl(var(--text-muted))' }}>Subjects</span>
            <span style={{ color: 'hsl(var(--text-muted))' }}>/</span>
            <span style={{ color: subject.color, fontWeight: 600 }}>{subject.title}</span>
            <span style={{ color: 'hsl(var(--text-muted))' }}>/</span>
            <span style={{ color: 'hsl(var(--text-primary))', fontWeight: 600 }}>{topic.title}</span>
          </div>

          <button 
            className={`btn ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onToggleComplete(topic.id)}
            style={{ 
              fontSize: '0.8rem', 
              padding: '0.4rem 1rem', 
              backgroundColor: isCompleted ? '#10b981' : '', 
              color: '#fff',
              borderColor: isCompleted ? '#10b981' : '' 
            }}
          >
            <CheckCircle size={16} />
            {isCompleted ? 'Completed' : 'Mark Completed'}
          </button>
        </div>

        {/* Main GFG Link Card */}
        <div style={{ 
          background: `linear-gradient(135deg, rgba(20, 24, 40, 0.9), rgba(10, 12, 22, 0.95))`,
          border: '1px solid hsl(var(--border-color))',
          borderRadius: '16px',
          padding: '4rem 2rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
          justifyContent: 'center',
          minHeight: '50vh'
        }}>
          <div style={{ 
            position: 'absolute', 
            top: '-50px', 
            right: '-50px', 
            width: '150px', 
            height: '150px', 
            borderRadius: '50%', 
            background: `radial-gradient(circle, ${subject.color}22, transparent)`,
            filter: 'blur(30px)'
          }} />

          <div style={{ padding: '1.25rem', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.03)', color: subject.color, display: 'inline-flex', border: '1px solid rgba(255,255,255,0.05)' }}>
            <BookOpen size={40} />
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', lineHeight: 1.2, maxWidth: '600px' }}>
            {topic.title}
          </h1>

          <p style={{ fontSize: '0.95rem', color: 'hsl(var(--text-secondary))', maxWidth: '600px', lineHeight: 1.6 }}>
            This topic is part of the core <strong>{subject.title}</strong> syllabus. View full concepts, interactive charts, and examples directly on GeeksforGeeks.
          </p>

          <a 
            href={topic.url || subject.gfgLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn btn-primary animate-pulse"
            style={{ 
              gap: '0.6rem', 
              fontSize: '0.95rem', 
              padding: '0.75rem 2rem', 
              background: subject.color, 
              borderColor: subject.color,
              boxShadow: `0 4px 14px ${subject.color}44` 
            }}
          >
            <ExternalLink size={16} />
            Open GeeksforGeeks Tutorial
          </a>

          {/* AI Assistant Help Banner */}
          <div style={{ 
            marginTop: '2.5rem',
            padding: '1.25rem',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(255,255,255,0.01)',
            maxWidth: '500px',
            textAlign: 'left',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}>
            <Sparkles size={18} style={{ color: '#a78bfa', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Ask the Study Assistant</h4>
              <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', lineHeight: 1.4 }}>
                Want a personalized explanation, code implementation, or cheat sheet without leaving the page? Ask our **AI Study Assistant on the right** for help with <strong>"{topic.title}"</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="content-area animate-fade-in">
      {/* Top Navigation / Breadcrumb */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: 'hsl(var(--text-muted))' }}>Subjects</span>
          <span style={{ color: 'hsl(var(--text-muted))' }}>/</span>
          <span style={{ color: subject.color, fontWeight: 600 }}>{subject.title}</span>
          <span style={{ color: 'hsl(var(--text-muted))' }}>/</span>
          <span style={{ color: 'hsl(var(--text-primary))', fontWeight: 600 }}>{topic.title}</span>
        </div>

        <button 
          className={`btn ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
          onClick={() => onToggleComplete(topic.id)}
          style={{ 
            fontSize: '0.8rem', 
            padding: '0.4rem 1rem', 
            backgroundColor: isCompleted ? '#10b981' : '', 
            color: '#fff',
            borderColor: isCompleted ? '#10b981' : '' 
          }}
        >
          <CheckCircle size={16} />
          {isCompleted ? 'Completed' : 'Mark Completed'}
        </button>
      </div>

      {/* Main Topic Card Header */}
      <div style={{ 
        background: `linear-gradient(135deg, rgba(20, 24, 40, 0.9), rgba(10, 12, 22, 0.95))`,
        border: '1px solid hsl(var(--border-color))',
        borderRadius: '16px',
        padding: '2rem',
        marginBottom: '2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ 
          position: 'absolute', 
          top: '-50px', 
          right: '-50px', 
          width: '150px', 
          height: '150px', 
          borderRadius: '50%', 
          background: `radial-gradient(circle, ${subject.color}22, transparent)`,
          filter: 'blur(30px)'
        }} />
        
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.75rem', lineHeight: 1.2 }}>
          {topic.title}
        </h1>
        {topic.summary && (
          <p style={{ fontSize: '1.1rem', color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem', maxWidth: '800px' }}>
            {topic.summary}
          </p>
        )}

        <a 
          href={topic.url || subject.gfgLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ gap: '0.5rem', fontSize: '0.8rem', padding: '0.5rem 1rem' }}
        >
          <ExternalLink size={14} />
          View original GeeksforGeeks Tutorial
        </a>
      </div>

      {/* Structured Cheat Sheet Details */}
      {topic.details && (
        <div style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, borderLeft: `4px solid ${subject.color}`, paddingLeft: '0.75rem', marginBottom: '1.25rem' }}>
            Key Concepts & Summary
          </h3>
          <div className="markdown-body" style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.975rem' }}>
            {renderDetails(topic.details)}
          </div>
        </div>
      )}

      {/* Key Definitions Cards */}
      {topic.keyConcepts && topic.keyConcepts.length > 0 && (
        <div style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lightbulb size={18} style={{ color: '#f59e0b' }} /> Essential Glossary
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {topic.keyConcepts.map((kc, idx) => (
              <div key={idx} style={{ 
                backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid hsl(var(--border-color))',
                borderRadius: '10px',
                padding: '1.25rem'
              }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '0.4rem' }}>{kc.name}</h4>
                <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))', lineHeight: 1.5 }}>{kc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Code Snippet Box */}
      {topic.codeSnippet && (
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Code size={18} style={{ color: '#10b981' }} /> Implementation & Reference Code
            </h3>
            <button 
              onClick={handleCopyCode}
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: copySuccess ? '#10b981' : 'hsl(var(--text-secondary))', 
                fontSize: '0.8rem',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              {copySuccess ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <div style={{ position: 'relative' }}>
            <pre style={{ margin: 0 }}>
              <code className={`language-${topic.codeLanguage || 'javascript'}`}>
                {topic.codeSnippet}
              </code>
            </pre>
          </div>
        </div>
      )}

      {/* Interactive Quiz / Flashcard */}
      {topic.quiz && (
        <div style={{ 
          backgroundColor: 'rgba(13, 17, 28, 0.4)', 
          border: '1px solid hsl(var(--border-color))',
          borderRadius: '12px',
          padding: '1.75rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#fff' }}>
            <Award size={18} style={{ color: '#a78bfa' }} /> Quick Knowledge Check
          </h3>
          <p style={{ fontWeight: 600, fontSize: '0.95rem', color: '#fff', marginBottom: '1.25rem' }}>
            {topic.quiz.question}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {topic.quiz.options.map((option, idx) => {
              let btnStyle = {
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '0.85rem 1.25rem',
                borderRadius: '8px',
                border: '1px solid hsl(var(--border-color))',
                backgroundColor: 'rgba(255,255,255,0.02)',
                color: 'hsl(var(--text-secondary))',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.9rem',
                transition: 'all 0.15s ease'
              };

              if (selectedOption === idx) {
                btnStyle.borderColor = '#3b82f6';
                btnStyle.backgroundColor = 'rgba(59, 130, 246, 0.08)';
                btnStyle.color = '#fff';
              }

              if (quizSubmitted) {
                if (idx === topic.quiz.correctIndex) {
                  btnStyle.borderColor = '#10b981';
                  btnStyle.backgroundColor = 'rgba(16, 185, 129, 0.15)';
                  btnStyle.color = '#10b981';
                  btnStyle.fontWeight = '700';
                } else if (selectedOption === idx) {
                  btnStyle.borderColor = '#ef4444';
                  btnStyle.backgroundColor = 'rgba(239, 68, 68, 0.15)';
                  btnStyle.color = '#ef4444';
                }
              }

              return (
                <button 
                  key={idx}
                  style={btnStyle}
                  onClick={() => !quizSubmitted && setSelectedOption(idx)}
                  disabled={quizSubmitted}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {!quizSubmitted ? (
              <button 
                className="btn btn-primary" 
                onClick={handleQuizSubmit}
                disabled={selectedOption === null}
                style={{ fontSize: '0.85rem', padding: '0.5rem 1.2rem' }}
              >
                Submit Answer
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: selectedOption === topic.quiz.correctIndex ? '#10b981' : '#ef4444', fontWeight: 600, fontSize: '0.9rem' }}>
                {selectedOption === topic.quiz.correctIndex ? 'Correct Answer!' : 'Incorrect Answer'}
              </div>
            )}
          </div>

          {showExplanation && (
            <div style={{ 
              marginTop: '1.25rem', 
              paddingTop: '1.25rem', 
              borderTop: '1px solid hsl(var(--border-color))',
              fontSize: '0.85rem',
              color: 'hsl(var(--text-secondary))',
              lineHeight: 1.5
            }}>
              <strong style={{ color: '#fff', display: 'block', marginBottom: '0.25rem' }}>Explanation:</strong>
              {topic.quiz.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );

}

// Interactive graphic for clean welcome screen
function GraduationCapIllustration() {
  return (
    <div style={{ marginBottom: '2rem', display: 'inline-flex', padding: '1.5rem', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)' }}>
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
        <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/>
      </svg>
    </div>
  );
}
