// components/Navbar.js - WITH STAFF SUPPORT
import React from 'react';
import './Navbar.css';

function Navbar({ currentPage, setCurrentPage, onLogout, userEmail, userRole }) {
  const getAppTitle = () => {
    switch(userRole) {
      case 'admin':
        return 'Hostel Complaint System (Admin)';
      case 'staff':
        return 'Hostel Complaint System (Staff)';
      default:
        return 'Hostel Complaint System';
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <h1 className="app-name">{getAppTitle()}</h1>
        
        <div className="nav-links">
          {userRole === 'admin' ? (
            <>
              <button
                onClick={() => setCurrentPage('admin-dashboard')}
                className={`nav-link ${currentPage === 'admin-dashboard' ? 'active' : ''}`}
              >
                All Complaints
              </button>
              <button
                onClick={() => setCurrentPage('report-dashboard')}
                className={`nav-link ${currentPage === 'report-dashboard' ? 'active' : ''}`}
              >
                Report Dashboard
              </button>
            </>
          ) : userRole === 'staff' ? (
            <>
              <button
                onClick={() => setCurrentPage('staff-dashboard')}
                className={`nav-link ${currentPage === 'staff-dashboard' ? 'active' : ''}`}
              >
                My Assignments
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
              >
                Dashboard
              </button>
              
              <button
                onClick={() => setCurrentPage('my-complaints')}
                className={`nav-link ${currentPage === 'my-complaints' ? 'active' : ''}`}
              >
                My Complaints
              </button>
            </>
          )}
        </div>

        <div className="nav-user">
          <span className="user-email">{userEmail}</span>
          <button onClick={onLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;