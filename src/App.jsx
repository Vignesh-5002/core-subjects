import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ContentViewer from './components/ContentViewer';
import AIAssistant from './components/AIAssistant';
import { subjectsData } from './data/subjectsData';

function App() {
  const [activeSubject, setActiveSubject] = useState('');
  const [activeTopic, setActiveTopic] = useState(null);
  const [completedTopics, setCompletedTopics] = useState({});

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

  return (
    <div className="app-container">
      {/* Sidebar - Navigation Tree & Progress */}
      <Sidebar
        activeSubject={activeSubject}
        activeTopic={activeTopic}
        setActiveSubject={setActiveSubject}
        setActiveTopic={setActiveTopic}
        completedTopics={completedTopics}
        progressPercentage={overallProgress}
      />

      {/* Main Content Viewer (Markdown Cheat Sheets & Quizzes) */}
      <ContentViewer
        subjectId={activeSubject}
        subject={currentSubjectObj}
        topic={activeTopic}
        onToggleComplete={handleToggleComplete}
        isCompleted={activeTopic ? !!completedTopics[activeTopic.id] : false}
      />

      {/* Right Sidebar - AI Study Assistant */}
      <AIAssistant
        activeTopic={activeTopic}
        activeSubject={activeSubject}
      />
    </div>
  );
}

export default App;
