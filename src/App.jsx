import React, { useState, useEffect } from 'react';
import { Menu, Sparkles, GraduationCap } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ContentViewer from './components/ContentViewer';
import AIAssistant from './components/AIAssistant';
import { subjectsData } from './data/subjectsData';

function App() {
  const [activeSubject, setActiveSubject] = useState('');
  const [activeTopic, setActiveTopic] = useState(null);
  const [completedTopics, setCompletedTopics] = useState({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Load completed progress from localStorage on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem('completed_topics');
    if (savedProgress) {
      try {
        setCompletedTopics(JSON.parse(savedProgress));
      } catch (e) {
        console.error('Failed to parse completed topics:', e);
      }
    }
  }, []);

  // Close active drawers with Escape for keyboard/tablet accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false);
        setIsAssistantOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleComplete = (topicId) => {
    setCompletedTopics(prev => {
      const updated = {
        ...prev,
        [topicId]: !prev[topicId]
      };
      localStorage.setItem('completed_topics', JSON.stringify(updated));
      return updated;
    });
  };

  // Calculate overall progress percentage
  const calculateOverallProgress = () => {
    let totalTopics = 0;
    let completedCount = 0;

    Object.values(subjectsData).forEach(subject => {
      totalTopics += subject.topics.length;
      subject.topics.forEach(topic => {
        if (completedTopics[topic.id]) {
          completedCount++;
        }
      });
    });

    return totalTopics === 0 ? 0 : Math.round((completedCount / totalTopics) * 100);
  };

  const overallProgress = calculateOverallProgress();
  const currentSubjectObj = subjectsData[activeSubject] || null;
  const anyDrawerOpen = isSidebarOpen || isAssistantOpen;

  const openSidebar = () => {
    setIsAssistantOpen(false);
    setIsSidebarOpen(true);
  };

  const openAssistant = () => {
    setIsSidebarOpen(false);
    setIsAssistantOpen(true);
  };

  const closeAllDrawers = () => {
    setIsSidebarOpen(false);
    setIsAssistantOpen(false);
  };

  return (
    <div className="app-container">
      {/* Mobile & Tablet Sticky Header Bar */}
      <header className="mobile-header">
        <button
          type="button"
          className="btn btn-secondary mobile-header-btn mobile-menu-trigger"
          onClick={openSidebar}
          aria-label="Open subjects menu"
          aria-expanded={isSidebarOpen}
        >
          <Menu size={18} />
          <span>Topics</span>
        </button>

        <div className="mobile-brand">
          <GraduationCap size={20} style={{ color: '#3b82f6', flexShrink: 0 }} />
          <div className="mobile-brand-text">
            <span className="mobile-brand-title">Core Hub</span>
            <span className="mobile-brand-progress">{overallProgress}% done</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary mobile-header-btn"
          onClick={openAssistant}
          aria-label="Open AI study assistant"
          aria-expanded={isAssistantOpen}
        >
          <Sparkles size={16} />
          <span>AI Tutor</span>
        </button>
      </header>

      {/* Backdrop for mobile/tablet slide-over drawers */}
      {anyDrawerOpen && (
        <div
          className="drawer-backdrop"
          onClick={closeAllDrawers}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - Navigation Tree & Progress */}
      <Sidebar
        activeSubject={activeSubject}
        activeTopic={activeTopic}
        setActiveSubject={setActiveSubject}
        setActiveTopic={setActiveTopic}
        completedTopics={completedTopics}
        progressPercentage={overallProgress}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Viewer (Markdown Cheat Sheets & Quizzes) */}
      <ContentViewer
        subjectId={activeSubject}
        subject={currentSubjectObj}
        topic={activeTopic}
        onToggleComplete={handleToggleComplete}
        isCompleted={activeTopic ? !!completedTopics[activeTopic.id] : false}
        onOpenSidebar={openSidebar}
      />

      {/* Right Sidebar - AI Study Assistant */}
      <AIAssistant
        activeTopic={activeTopic}
        activeSubject={activeSubject}
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  );
}

export default App;
