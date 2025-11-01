// components/Dashboard.js
import React from 'react';
import './Dashboard.css';

function Dashboard({ setCurrentPage, user }) {
  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h2 className="welcome-title">Welcome, {user.email}!</h2>
        <p className="welcome-text">
          Submit your hostel complaints and track their status easily
        </p>
        
        <button 
          onClick={() => setCurrentPage('submit')}
          className="submit-complaint-btn"
        >
          Submit a Complaint
        </button>
      </div>

      <div className="info-section">
        <div className="info-card">
          <h3>Quick Guide</h3>
          <ul>
            <li>Click "Submit a Complaint" to report any hostel issues</li>
            <li>Visit "My Complaints" to view all your submitted complaints</li>
            <li>Track the status of your complaints in real-time</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;