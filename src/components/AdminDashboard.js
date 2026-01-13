// components/AdminDashboard.js - UPDATED WITH VALIDATION WORKFLOW

import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './AdminDashboard.css';

function AdminDashboard({ user }) {
  const [complaints, setComplaints] = useState([]); 
  const [filteredComplaints, setFilteredComplaints] = useState([]); 
  const [currentFilter, setCurrentFilter] = useState('all'); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [adminEmail, setAdminEmail] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalData, setModalData] = useState({
    status: '',
    assigned_to: '',
    resolve_by: '',
    admin_notes: ''
  });

  useEffect(() => {
    fetchAdminEmail();
    fetchComplaints();
    fetchStaffList();
  }, []);

  const fetchAdminEmail = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setAdminEmail(data?.email || '');
    } catch (error) {
      console.error('Error fetching admin email:', error);
    }
  };

  // Filter complaints when filter changes
  useEffect(() => {
    let filtered;
    if (currentFilter === 'all') {
      filtered = complaints;
    } else if (currentFilter === 'pending-validation') {
      filtered = complaints.filter(
        (complaint) => complaint.status === 'pending-validation'
      );
    } else {
      filtered = complaints.filter(
        (complaint) => (complaint.status || 'pending').toLowerCase() === currentFilter
      );
    }
    setFilteredComplaints(filtered);
  }, [currentFilter, complaints]); 

  const fetchStaffList = async () => {
    try {
      const { data, error } = await supabase
        .from('staff_members')
        .select('*')
        .eq('is_available', true)
        .order('staff_name');

      if (error) throw error;
      console.log('Fetched staff list:', data);
      setStaffList(data || []);
    } catch (error) {
      console.error('Error fetching staff list:', error);
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      console.log('Fetched complaints:', data);
      setComplaints(data || []); 
    } catch (error) {
      console.error('Error fetching complaints:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setModalData({
      status: complaint.status || 'pending',
      assigned_to: complaint.assigned_to || '',
      resolve_by: formatDateForInput(complaint.resolve_by),
      admin_notes: complaint.admin_notes || ''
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

    setIsUpdating(true);
    try {
      // Auto-update status to in-progress when assigning to staff
      let newStatus = modalData.status;
      if (modalData.assigned_to && modalData.status === 'pending') {
        newStatus = 'in-progress';
      }

      const { data, error } = await supabase
        .from('complaints')
        .update({
          status: newStatus,
          assigned_to: modalData.assigned_to || null,
          resolve_by: modalData.resolve_by || null,
          admin_notes: modalData.admin_notes || null,
          updated_at: new Date().toISOString()
        })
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
      
      // Show success message
      alert('Complaint updated successfully!' + (newStatus === 'in-progress' ? ' Status changed to In-Progress.' : ''));
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating complaint: ' + error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle admin validation (approve or reject)
  const handleValidateComplaint = async (complaintId, approved, validationNotes = '') => {
    try {
      const updatePayload = {
        status: approved ? 'resolved' : 'in-progress',
        validation_status: approved ? 'approved' : 'rejected',
        validation_notes: validationNotes || null,
        validated_at: new Date().toISOString(),
        validated_by: adminEmail
      };

      const { data, error } = await supabase
        .from('complaints')
        .update(updatePayload)
        .eq('id', complaintId)
        .select()
        .single();

      if (error) throw error;

      setComplaints(prevComplaints =>
        prevComplaints.map(c =>
          c.id === complaintId ? data : c
        )
      );
      
      alert(approved ? 'Complaint approved and resolved! ✓' : 'Complaint sent back for rework.');
    } catch (error) {
      console.error('Validation error:', error);
      alert('Error validating complaint: ' + error.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'in-progress': return 'status-progress';
      case 'pending-validation': return 'status-validation';
      case 'resolved': return 'status-resolved';
      default: return 'status-pending';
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

  if (loading && complaints.length === 0) { 
    return (
      <div className="complaints-container">
        <div className="loading">Loading all student complaints...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="complaints-container">
        <div className="error-message">
          <h3>Error loading complaints</h3>
          <p>{error}</p>
          <button onClick={fetchComplaints} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="complaints-container">
        <h2 className="complaints-title">All Student Complaints</h2>
        
        {/* Filter Controls */}
        <div className="filter-controls">
          <button
            className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('all')}
          >
            All ({complaints.length})
          </button>
          <button
            className={`filter-btn ${currentFilter === 'pending' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('pending')}
          >
            Pending ({complaints.filter(c => c.status === 'pending').length})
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
            Validation ({complaints.filter(c => c.status === 'pending-validation').length})
          </button>
          <button
            className={`filter-btn ${currentFilter === 'resolved' ? 'active' : ''}`}
            onClick={() => setCurrentFilter('resolved')}
          >
            Resolved ({complaints.filter(c => c.status === 'resolved').length})
          </button>
        </div>

        {complaints.length === 0 ? (
          <div className="no-complaints">
            <p>There are no student complaints yet.</p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="no-complaints">
            <p>No complaints found for the "<strong>{currentFilter}</strong>" filter.</p>
          </div>
        ) : (
          <div className="complaints-grid">
            {filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="complaint-card admin-card">
                <div className="complaint-header">
                  <h3 className="complaint-category">{complaint.category}</h3>
                  <span className={`status-badge ${getStatusBadgeClass(complaint.status)}`}>
                    {complaint.status === 'pending-validation' ? 'Validation' : complaint.status || 'pending'}
                  </span>
                </div>
                
                <div className="complaint-details">
                  <p><strong>Student:</strong> {complaint.name} ({complaint.student_id})</p>
                  <p><strong>Email:</strong> {complaint.user_email}</p>
                  <p><strong>Location:</strong> {complaint.hostel_block} - Room {complaint.room_number}</p>
                  <p><strong>Description:</strong> {complaint.description}</p>
                  <hr className="card-divider" />
                  <p><strong>Assigned To:</strong> {complaint.assigned_to || 'Not Assigned'}</p>
                  <p><strong>Resolve By:</strong> {formatDate(complaint.resolve_by)}</p>
                  <p><strong>Notes:</strong> {complaint.admin_notes || 'N/A'}</p>
                  {complaint.validation_notes && (
                    <p><strong>Validation Feedback:</strong> {complaint.validation_notes}</p>
                  )}
                </div>
                
                <div className="complaint-footer">
                  <span className="complaint-date">
                    Submitted: {formatDate(complaint.created_at)}
                  </span>
                  {complaint.status !== 'pending-validation' && (
                    <button className="manage-btn" onClick={() => openModal(complaint)}>
                      Manage
                    </button>
                  )}
                </div>

                {/* Validation actions ONLY for pending-validation status */}
                {complaint.status === 'pending-validation' && (
                  <div className="validation-actions">
                    <div className="validation-header">
                      <strong>Admin Approval Required</strong>
                    </div>
                    <button 
                      className="validate-approve-btn"
                      onClick={() => handleValidateComplaint(complaint.id, true)}
                    >
                      ✓ Approve & Resolve
                    </button>
                    <button 
                      className="validate-reject-btn"
                      onClick={() => handleValidateComplaint(complaint.id, false, 'Please review and make necessary changes.')}
                    >
                      ✗ Send Back to Staff
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && selectedComplaint && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Manage Complaint</h2>
            <p className="modal-subtitle">
              From: <strong>{selectedComplaint.name}</strong> ({selectedComplaint.hostel_block} - {selectedComplaint.room_number})
            </p>
            
            <form onSubmit={handleUpdateComplaint} className="modal-form">
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={modalData.status} onChange={handleModalChange}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In-Progress</option>
                  <option value="pending-validation">Pending Validation</option>
                  <option value="resolved">Resolved</option>
                </select>
                <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
                  ℹ️ Workflow: Pending → In-Progress → Validation → Resolved
                </small>
              </div>

              <div className="form-group">
                <label>Assign to Staff</label>
                <select 
                  name="assigned_to" 
                  value={modalData.assigned_to} 
                  onChange={handleModalChange}
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((staff) => (
                    <option key={staff.id} value={staff.email}>
                      {staff.staff_name} {staff.department ? `(${staff.department})` : ''}
                    </option>
                  ))}
                </select>
                <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
                  {modalData.assigned_to && modalData.status === 'pending' && 
                    '⚠️ Status will auto-change to "In-Progress" when you assign staff'}
                </small>
              </div>

              <div className="form-group">
                <label>Resolve By (Deadline)</label>
                <input
                  type="date"
                  name="resolve_by"
                  value={modalData.resolve_by}
                  onChange={handleModalChange}
                />
              </div>

              <div className="form-group">
                <label>Admin Notes</label>
                <textarea
                  name="admin_notes"
                  value={modalData.admin_notes}
                  onChange={handleModalChange}
                  rows="4"
                  placeholder="Add notes for this complaint..."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-btn-cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn-save" disabled={isUpdating}>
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

export default AdminDashboard;