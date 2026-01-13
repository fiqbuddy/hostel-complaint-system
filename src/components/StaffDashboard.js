// components/StaffDashboard.js - SIMPLIFIED FOR STAFF WORKFLOW
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './StaffDashboard.css';

function StaffDashboard({ user }) {
  const [complaints, setComplaints] = useState([]); 
  const [filteredComplaints, setFilteredComplaints] = useState([]); 
  const [currentFilter, setCurrentFilter] = useState('all'); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [staffEmail, setStaffEmail] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalData, setModalData] = useState({
    status: '',
    staff_notes: ''
  });

  useEffect(() => {
    const initializeStaffData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch staff email
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('email')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;
        
        if (!profileData?.email) {
          throw new Error('Staff email not found in profile');
        }

        const email = profileData.email;
        setStaffEmail(email);

        // Fetch assigned complaints
        const { data: complaintsData, error: complaintsError } = await supabase
          .from('complaints')
          .select('*')
          .eq('assigned_to', email)
          .order('created_at', { ascending: false });

        if (complaintsError) throw complaintsError;
        
        console.log('Fetched assigned complaints:', complaintsData);
        setComplaints(complaintsData || []); 
      } catch (error) {
        console.error('Error initializing staff data:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      initializeStaffData();
    }
  }, [user?.id]);

  // Filter complaints when filter changes
  useEffect(() => {
    let filtered;
    if (currentFilter === 'all') {
      filtered = complaints;
    } else {
      filtered = complaints.filter(
        (complaint) => (complaint.status || 'in-progress').toLowerCase() === currentFilter
      );
    }
    setFilteredComplaints(filtered);
  }, [currentFilter, complaints]);

  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setModalData({
      status: complaint.status || 'in-progress',
      staff_notes: complaint.admin_notes || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedComplaint(null);
    setIsUpdating(false);
  };

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    setModalData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    // Prevent modifying a resolved complaint
    if (selectedComplaint.status === 'resolved') {
      alert('This complaint has been resolved and cannot be modified.');
      return;
    }

    setIsUpdating(true);
    try {
      const updatePayload = {
        status: modalData.status,
        admin_notes: modalData.staff_notes || null,
        updated_at: new Date().toISOString()
      };

      if (modalData.status === 'pending-validation') {
        updatePayload.validation_requested_at = new Date().toISOString();
        updatePayload.validation_requested_by = staffEmail;
      }

      const { data, error } = await supabase
        .from('complaints')
        .update(updatePayload)
        .eq('id', selectedComplaint.id)
        .select()
        .single();

      if (error) throw error;

      setComplaints(prevComplaints =>
        prevComplaints.map(c =>
          c.id === selectedComplaint.id ? data : c
        )
      );
      
      closeModal();
      alert('Complaint updated successfully!');
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating complaint: ' + error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'in-progress': return 'status-progress';
      case 'pending-validation': return 'status-validation';
      case 'resolved': return 'status-resolved';
      default: return 'status-progress';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) { 
    return (
      <div className="complaints-container">
        <div className="loading">Loading your assigned complaints...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="complaints-container">
        <div className="error-message">
          <h3>Error loading complaints</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="complaints-container">
        <h2 className="complaints-title">My Assigned Complaints</h2>
        
        {/* Filter Controls - SIMPLIFIED */}
        <div className="filter-controls">
          <button
            className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('all')}
          >
            All ({complaints.length})
          </button>
          <button
            className={`filter-btn ${currentFilter === 'in-progress' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('in-progress')}
          >
            In-Progress ({complaints.filter(c => c.status === 'in-progress').length})
          </button>
          <button
            className={`filter-btn ${currentFilter === 'pending-validation' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('pending-validation')}
          >
            Waiting Approval ({complaints.filter(c => c.status === 'pending-validation').length})
          </button>

          {/* Added: Resolved view (staff can see resolved but cannot change) */}
          <button
            className={`filter-btn ${currentFilter === 'resolved' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('resolved')}
          >
            Resolved ({complaints.filter(c => c.status === 'resolved').length})
          </button>
        </div>

        {complaints.length === 0 ? (
          <div className="no-complaints">
            <p>You don't have any assigned complaints yet.</p>
            <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '8px' }}>
              Logged in as: <strong>{staffEmail}</strong>
            </p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>No complaints found for the "<strong>{currentFilter}</strong>" filter.</p>
          </div>
        ) : (
          <div className="complaints-grid">
            {filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="complaint-card staff-card">
                <div className="complaint-header">
                  <h3 className="complaint-category">{complaint.category}</h3>
                  <span className={`status-badge ${getStatusBadgeClass(complaint.status)}`}>
                    {complaint.status === 'resolved'
                      ? 'Resolved'
                      : complaint.status === 'pending-validation'
                      ? 'Awaiting Admin Approval'
                      : 'In-Progress'}
                  </span>
                </div>
                
                <div className="complaint-details">
                  <p><strong>Student:</strong> {complaint.name} ({complaint.student_id})</p>
                  <p><strong>Email:</strong> {complaint.user_email}</p>
                  <p><strong>Location:</strong> {complaint.hostel_block} - Room {complaint.room_number}</p>
                  <p><strong>Description:</strong> {complaint.description}</p>
                  <hr className="card-divider" />
                  <p><strong>Resolve By:</strong> {formatDate(complaint.resolve_by)}</p>
                  {complaint.admin_notes && (
                    <p><strong>Notes:</strong> {complaint.admin_notes}</p>
                  )}
                  {complaint.validation_notes && (
                    <p><strong>Admin Feedback:</strong> {complaint.validation_notes}</p>
                  )}
                </div>
                
                <div className="complaint-footer">
                  <span className="complaint-date">
                    Assigned: {formatDate(complaint.created_at)}
                  </span>
                  <button className="manage-btn" onClick={() => openModal(complaint)}>
                    {complaint.status === 'resolved'
                      ? 'View'
                      : complaint.status === 'pending-validation'
                      ? 'Awaiting Admin'
                      : 'Update Status'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal - SIMPLIFIED OPTIONS */}
      {isModalOpen && selectedComplaint && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Update Complaint Status</h2>
            <p className="modal-subtitle">
              From: <strong>{selectedComplaint.name}</strong> ({selectedComplaint.hostel_block} - {selectedComplaint.room_number})
            </p>
            
            <form onSubmit={handleUpdateComplaint} className="modal-form">
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={modalData.status} onChange={handleModalChange}>
                  <option value="in-progress">In-Progress</option>
                  <option value="pending-validation">Ready for Admin Validation</option>
                </select>
                <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
                  ℹ️ You can only work on complaints or submit them for admin approval
                </small>
              </div>

              <div className="form-group">
                <label>Work Notes</label>
                <textarea
                  name="staff_notes"
                  value={modalData.staff_notes}
                  onChange={handleModalChange}
                  rows="4"
                  placeholder="Add notes about the work done..."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-btn-cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn-save" disabled={isUpdating || selectedComplaint.status === 'pending-validation'}>
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default StaffDashboard;