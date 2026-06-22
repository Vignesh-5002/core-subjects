import React, { useState } from 'react';
import { subjectsData } from '../data/subjectsData';
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, GraduationCap, Award } from 'lucide-react';

export default function Sidebar({
  activeSubject,
  activeTopic,
  setActiveSubject,
  setActiveTopic,
  completedTopics,
  progressPercentage
}) {
  const [expandedSubjects, setExpandedSubjects] = useState({
    "computer-networks": true,
    "dbms": false,
    "operating-systems": false,
    "oops-java": false
  });
  const [expandedCategories, setExpandedCategories] = useState({});

  const toggleExpand = (subjectId) => {
    setExpandedSubjects(prev => ({
      ...prev,
      [subjectId]: !prev[subjectId]
    }));
  };

  const toggleCategoryExpand = (catKey) => {
    setExpandedCategories(prev => ({
      ...prev,
      [catKey]: prev[catKey] === undefined ? false : !prev[catKey]
    }));
  };

  const getSubjectProgress = (subjectId) => {
    const subject = subjectsData[subjectId];
    if (!subject) return 0;
    const total = subject.topics.length;
    const completed = subject.topics.filter(t => completedTopics[t.id]).length;
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  };

  return (
    <aside className="glass-panel glass-panel-left">
      {/* Header */}
      <div className="sidebar-header">
        <GraduationCap size={28} className="text-blue-500" style={{ color: '#3b82f6' }} />
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>Core Hub</h2>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-secondary))' }}>CS Fundamentals</span>
        </div>
      </div>

      {/* Progress Card */}
      <div style={{ padding: '1.25rem', borderBottom: '1px solid hsl(var(--border-color))', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'hsl(var(--text-secondary))', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award size={15} style={{ color: '#f59e0b' }} /> Overall Progress
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#3b82f6' }}>{progressPercentage}%</span>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${progressPercentage}%`, backgroundColor: '#3b82f6' }}
          />
        </div>
      </div>

      {/* Subjects & Topics Tree */}
      <div className="sidebar-scroll">
        {Object.entries(subjectsData).map(([subId, subject]) => {
          const isExpanded = expandedSubjects[subId];
          const subProgress = getSubjectProgress(subId);

          // Group topics by category
          const topicsByCategory = {};
          subject.topics.forEach(topic => {
            const cat = topic.category || "General";
            if (!topicsByCategory[cat]) topicsByCategory[cat] = [];
            topicsByCategory[cat].push(topic);
          });
          
          return (
            <div key={subId} className="subject-group">
              <button 
                className="subject-title-btn"
                onClick={() => toggleExpand(subId)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div 
                    style={{ 
                      width: '8px', 
                      height: '8px', 
                      borderRadius: '50%', 
                      backgroundColor: subject.color 
                    }} 
                  />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{subject.title}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {subProgress === 100 && (
                    <CheckCircle2 size={14} style={{ color: '#10b981' }} />
                  )}
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </div>
              </button>

              {isExpanded && (
                <div className="topic-list animate-fade-in" style={{ paddingLeft: '0.5rem' }}>
                  {Object.entries(topicsByCategory).map(([categoryName, catTopics]) => {
                    const catKey = `${subId}-${categoryName}`;
                    const containsActive = catTopics.some(t => t.id === activeTopic?.id);
                    const isCatExpanded = expandedCategories[catKey] !== undefined 
                      ? expandedCategories[catKey] 
                      : containsActive;

                    return (
                      <div key={categoryName} style={{ marginBottom: '0.25rem' }}>
                        <button
                          onClick={() => toggleCategoryExpand(catKey)}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%',
                            padding: '0.35rem 0.5rem',
                            background: containsActive ? 'rgba(255,255,255,0.03)' : 'transparent',
                            border: 'none',
                            color: containsActive ? '#fff' : 'hsl(var(--text-secondary))',
                            fontSize: '0.78rem',
                            fontWeight: containsActive ? 700 : 600,
                            cursor: 'pointer',
                            borderRadius: '4px',
                            textAlign: 'left',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                            {categoryName}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>({catTopics.length})</span>
                            {isCatExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                          </span>
                        </button>

                        {isCatExpanded && (
                          <div style={{ paddingLeft: '0.5rem', marginTop: '0.1rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            {catTopics.map(topic => {
                              const isActive = activeTopic?.id === topic.id;
                              const isCompleted = completedTopics[topic.id];
                              
                              return (
                                <button
                                  key={topic.id}
                                  className={`topic-item-btn ${isActive ? 'active' : ''}`}
                                  onClick={() => {
                                    setActiveSubject(subId);
                                    setActiveTopic(topic);
                                  }}
                                  style={{
                                    padding: '0.25rem 0.5rem',
                                    fontSize: '0.75rem'
                                  }}
                                >
                                  {isCompleted ? (
                                    <CheckCircle2 size={12} style={{ color: '#10b981', flexShrink: 0 }} />
                                  ) : (
                                    <BookOpen size={12} style={{ color: isActive ? '#3b82f6' : 'hsl(var(--text-muted))', flexShrink: 0 }} />
                                  )}
                                  <span style={{ 
                                    textOverflow: 'ellipsis', 
                                    overflow: 'hidden', 
                                    whiteSpace: 'nowrap',
                                    textDecoration: isCompleted ? 'line-through' : 'none',
                                    opacity: isCompleted ? 0.6 : 1
                                  }}>
                                    {topic.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
