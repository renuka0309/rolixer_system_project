import React, { useState } from 'react';
import Users from './components/Users';
import Projects from './components/Projects';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('users');

  return (
    <div className="App">
      <h1>Internship Project Management</h1>
      <div className="tabs">
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={activeTab === 'projects' ? 'active' : ''}
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'users' ? <Users /> : <Projects />}
      </div>
    </div>
  );
}

export default App;
