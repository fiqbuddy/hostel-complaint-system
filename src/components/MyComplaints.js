// components/MyComplaints.js
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './MyComplaints.css';

function MyComplaints({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchComplaints();
  }, [user.id]); // Only depend on user.id, not the entire user object

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComplaints(data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending':
        return 'status-pending';
      case 'in-progress':
        return 'status-progress';
      case 'resolved':
        return 'status-resolved';
      default:
        return 'status-pending';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="complaints-container">
        <div className="loading">Loading your complaints...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="complaints-container">
        <div className="error-message">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="complaints-container">
      <h2 className="complaints-title">My Complaints</h2>
      
      {complaints.length === 0 ? (
        <div className="no-complaints">
          <p>You haven't submitted any complaints yet.</p>
        </div>
      ) : (
        <div className="complaints-grid">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="complaint-card">
              <div className="complaint-header">
                <h3 className="complaint-category">{complaint.category}</h3>
                <span className={`status-badge ${getStatusBadgeClass(complaint.status)}`}>
                  {complaint.status || 'pending'}
                </span>
              </div>
              
              <div className="complaint-details">
                <p><strong>Name:</strong> {complaint.name}</p>
                <p><strong>Student ID:</strong> {complaint.student_id}</p>
                <p><strong>Location:</strong> {complaint.hostel_block} - Room {complaint.room_number}</p>
                <p><strong>Description:</strong> {complaint.description}</p>
              </div>
              
              <div className="complaint-footer">
                <span className="complaint-date">
                  Submitted: {formatDate(complaint.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyComplaints;