/* components/Dashboard.js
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

export default Dashboard; */

// components/Dashboard.js
import React from 'react';
import './Dashboard.css';

function Dashboard({ setCurrentPage, user }) {
  // Extract first name from email
  const getUserName = (email) => {
    return email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1);
  };

  return (
    <div className="dashboard-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          {/* <div className="greeting-badge">
            <span className="wave-emoji">👋</span>
            <span>Welcome back</span>
          </div> */}
          <h1 className="hero-title">
            Hello, <span className="gradient-text">{getUserName(user.email)}</span>
          </h1>
          <p className="hero-subtitle">
            Manage your hostel complaints effortlessly. We're here to help make your stay comfortable.
          </p>
          
          <div className="cta-buttons">
            <button 
              onClick={() => setCurrentPage('submit')}
              className="primary-btn"
            >
              <span className="btn-icon">📝</span>
              Submit New Complaint
            </button>
            {/* <button 
              onClick={() => setCurrentPage('my-complaints')}
              className="secondary-btn"
            >
              <span className="btn-icon">📋</span>
              View My Complaints
            </button> */}
          </div>
        </div>
        
        <div className="hero-illustration">
          <div className="floating-card card-1">
            <div className="card-icon">⚡</div>
            <div className="card-text">Quick Response</div>
          </div>
          <div className="floating-card card-2">
            <div className="card-icon">✅</div>
            <div className="card-text">Easy Tracking</div>
          </div>
          <div className="floating-card card-3">
            <div className="card-icon">🔔</div>
            <div className="card-text">Real-time Updates</div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="features-section">
        <h2 className="section-title">How It Works</h2>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon purple-gradient">
              <span>1️⃣</span>
            </div>
            <h3 className="feature-title">Submit Complaint</h3>
            <p className="feature-description">
              Report any hostel issues with detailed information and photos
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon orange-gradient">
              <span>2️⃣</span>
            </div>
            <h3 className="feature-title">Track Progress</h3>
            <p className="feature-description">
              Monitor your complaint status in real-time from your dashboard
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon purple-gradient">
              <span>3️⃣</span>
            </div>
            <h3 className="feature-title">Get Resolution</h3>
            <p className="feature-description">
              Receive updates and notifications when issues are resolved
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h4 className="stat-title">Quick Access</h4>
            <p className="stat-description">View all your complaints in one place</p>
            <button 
              onClick={() => setCurrentPage('my-complaints')}
              className="stat-link"
            >
              Go to My Complaints →
            </button>
          </div>
        </div>

        {/* <div className="stat-card">
          <div className="stat-icon">💡</div>
          <div className="stat-content">
            <h4 className="stat-title">Need Help?</h4>
            <p className="stat-description">Check our FAQ or contact support team</p>
            <button className="stat-link">
              Get Support →
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
}

export default Dashboard;