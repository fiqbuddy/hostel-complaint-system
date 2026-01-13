// App.js - WITH SESSION TIMEOUT
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ComplaintForm from './components/ComplaintForm';
import MyComplaints from './components/MyComplaints';
import AdminDashboard from './components/AdminDashboard'; 
import StaffDashboard from './components/StaffDashboard';
import ReportDashboard from './components/ReportDashboard/admindashboard';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('student'); 
  const [loading, setLoading] = useState(true);
  
  // Session timeout states
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  
  // Timeout configuration
  const INACTIVITY_TIMEOUT = 2 * 60 * 1000; // 15 minutes
  const WARNING_TIME = 60 * 1000; // Show warning 1 minute before logout
  const LOGOUT_TIME = INACTIVITY_TIMEOUT - WARNING_TIME;

  // ✅ Fetch user role with timeout
  const fetchUserRole = async (userId) => {
    try {
      console.log('Fetching role for user:', userId);
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Role fetch timeout')), 10000)
      );
      
      const fetchPromise = supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      
      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

      if (error) {
        console.error('Error fetching role:', error);
        return 'student';
      }

      const role = data?.role || 'student';
      console.log('User role:', role);
      return role;
    } catch (err) {
      console.error('Error fetching role:', err);
      return 'student';
    }
  };

  // ✅ Session Timeout Functions
  const setupInactivityTimer = () => {
    console.log('Setting up inactivity timer');
    clearAllTimers();

    // Set timer for warning
    warningTimeoutRef.current = setTimeout(() => {
      showWarningDialog();
    }, LOGOUT_TIME);

    // Listen for user activity
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, resetInactivityTimer, { passive: true });
    });
  };

  const resetInactivityTimer = () => {
    if (showWarning) {
      setShowWarning(false);
      setCountdown(60);
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    }
    
    clearAllTimers();
    
    // Restart timers
    warningTimeoutRef.current = setTimeout(() => {
      showWarningDialog();
    }, LOGOUT_TIME);

    // Re-add event listeners
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, resetInactivityTimer, { passive: true });
    });
  };

  const showWarningDialog = () => {
    console.log('Showing inactivity warning');
    setShowWarning(true);
    setCountdown(60);

    // Start countdown
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          handleAutoLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Set final logout timer
    timeoutRef.current = setTimeout(() => {
      handleAutoLogout();
    }, WARNING_TIME);
  };

  const handleAutoLogout = async () => {
    console.log('Auto logout due to inactivity');
    clearAllTimers();
    setShowWarning(false);
    
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Auto logout error:', error);
    }
  };

  const handleStayLoggedIn = () => {
    console.log('User chose to stay logged in');
    setShowWarning(false);
    resetInactivityTimer();
  };

  const clearAllTimers = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
      warningTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.removeEventListener(event, resetInactivityTimer);
    });
  };

  // ✅ Initialize auth state only once
  useEffect(() => {
    let isMounted = true;
    let initTimeout;

    const initializeAuth = async () => {
      try {
        console.log('Initializing auth...');
        
        initTimeout = setTimeout(() => {
          if (isMounted && loading) {
            console.error('Auth initialization timeout');
            setLoading(false);
          }
        }, 15000);
        
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session error:', error);
          if (isMounted) setLoading(false);
          return;
        }

        if (currentSession?.user && isMounted) {
          console.log('Session found:', currentSession.user.email);
          
          const role = await fetchUserRole(currentSession.user.id);
          
          if (isMounted) {
            setSession(currentSession);
            setUserRole(role);
            
            // Set initial page based on role
            if (role === 'admin') {
              setCurrentPage('admin-dashboard');
            } else if (role === 'staff') {
              setCurrentPage('staff-dashboard');
            } else {
              setCurrentPage('dashboard');
            }

            // ✅ Start inactivity timer after successful login
            setupInactivityTimer();
          }
        } else {
          console.log('No active session');
        }
      } catch (error) {
        console.error('Init error:', error);
      } finally {
        if (isMounted) {
          clearTimeout(initTimeout);
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // ✅ Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        console.log('Auth event:', event);
        
        if (!isMounted) return;

        if (event === 'SIGNED_OUT') {
          console.log('User signed out');
          setSession(null);
          setUserRole('student');
          setCurrentPage('dashboard');
          clearAllTimers(); // ✅ Clear timers on logout
          return;
        }
        
        if (event === 'SIGNED_IN' && newSession?.user) {
          console.log('User signed in:', newSession.user.email);
          
          fetchUserRole(newSession.user.id).then(role => {
            if (isMounted) {
              setSession(newSession);
              setUserRole(role);
              
              if (role === 'admin') {
                setCurrentPage('admin-dashboard');
              } else if (role === 'staff') {
                setCurrentPage('staff-dashboard');
              } else {
                setCurrentPage('dashboard');
              }

              // ✅ Start inactivity timer after login
              setupInactivityTimer();
            }
          }).catch(error => {
            console.error('Error fetching role:', error);
            if (isMounted) {
              setSession(newSession);
              setUserRole('student');
              setCurrentPage('dashboard');
              setupInactivityTimer();
            }
          });
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      clearAllTimers(); // ✅ Cleanup on unmount
    };
  }, []);

  const handleLogout = async () => {
    console.log('Logging out...');
    clearAllTimers(); // ✅ Clear timers before logout
    
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      setSession(null);
      setUserRole('student');
      setCurrentPage('dashboard');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  const renderPage = () => {
    if (userRole === 'admin') {
      switch(currentPage) {
        case 'report-dashboard':
          return <ReportDashboard user={session.user} />;
        case 'dashboard':
          return <AdminDashboard user={session.user} />;
        default:
          return <AdminDashboard user={session.user} />;
      }
    }

    if (userRole === 'staff') {
      return <StaffDashboard user={session.user} />;
    }

    switch(currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} user={session.user} />;
      case 'submit':
        return <ComplaintForm setCurrentPage={setCurrentPage} user={session.user} />;
      case 'my-complaints':
        return <MyComplaints user={session.user} />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} user={session.user} />;
    }
  };

  return (
    <div className="app">
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        onLogout={handleLogout}
        userEmail={session.user.email}
        userRole={userRole}
      />
      <div className="content">
        {renderPage()}
      </div>

      {/* ✅ Session Timeout Warning Dialog */}
      {showWarning && (
        <div className="session-warning-overlay">
          <div className="session-warning-dialog">
            <h2>⚠️ Session Expiring</h2>
            <p>Your session will expire in <strong>{countdown}</strong> seconds due to inactivity.</p>
            <p>Would you like to stay logged in?</p>
            <div className="warning-actions">
              <button onClick={handleStayLoggedIn} className="stay-btn">
                Stay Logged In
              </button>
              <button onClick={handleAutoLogout} className="logout-btn-warning">
                Logout Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;