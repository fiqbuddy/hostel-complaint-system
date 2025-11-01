// components/ComplaintForm.js
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import './ComplaintForm.css';

function ComplaintForm({ setCurrentPage, user }) {
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    hostelBlock: '',
    roomNumber: '',
    category: '',
    description: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const { data, error } = await supabase
        .from('complaints')
        .insert([
          {
            user_id: user.id,
            user_email: user.email,
            name: formData.name,
            student_id: formData.studentId,
            hostel_block: formData.hostelBlock,
            room_number: formData.roomNumber,
            category: formData.category,
            description: formData.description,
            status: 'pending' //Hold up first
          }
        ])
        .select();

      if (error) throw error;

      setMessage({ 
        text: 'Complaint submitted successfully!', 
        type: 'success' 
      });
      
      // Reset form
      setFormData({
        name: '',
        studentId: '',
        hostelBlock: '',
        roomNumber: '',
        category: '',
        description: ''
      });

      // Redirect to my complaints after 2 seconds
      setTimeout(() => {
        setCurrentPage('my-complaints');
      }, 2000);

    } catch (error) {
      setMessage({ 
        text: 'Error submitting complaint: ' + error.message, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page-container">
      <div className="form-container">
        <h2 className="form-title">Submit a Complaint</h2>
        
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="complaint-form">
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Student ID</label>
            <input
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Hostel Block</label>
              <input
                type="text"
                name="hostelBlock"
                value={formData.hostelBlock}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Room Number</label>
              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Complaint Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="electrical">Electrical</option>
              <option value="plumbing">Plumbing</option>
              <option value="furniture">Furniture</option>
              <option value="others">Others</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setCurrentPage('dashboard')}
              className="cancel-btn"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="submit-btn"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ComplaintForm;