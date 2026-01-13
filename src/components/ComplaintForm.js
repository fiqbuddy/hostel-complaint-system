// components/ComplaintForm.js
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { validators, validateComplaintForm, sanitizeOutput } from '../utils/inputValidators';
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
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Real-time field validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Update form data
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Validate field
    if (validators[name]) {
      const error = validators[name](value);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    // ✅ Comprehensive validation
    const validation = validateComplaintForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      setMessage({ 
        text: 'Please fix the errors in the form', 
        type: 'error' 
      });
      setLoading(false);
      return;
    }

    try {
      // ✅ Sanitize all inputs before sending to database
      const sanitizedData = {
        user_id: user.id,
        user_email: user.email,
        name: sanitizeOutput(formData.name.trim()),
        student_id: sanitizeOutput(formData.studentId.trim().toUpperCase()),
        hostel_block: sanitizeOutput(formData.hostelBlock.trim()),
        room_number: sanitizeOutput(formData.roomNumber.trim()),
        category: formData.category.toLowerCase(), // Already validated
        description: sanitizeOutput(formData.description.trim()),
        status: 'pending'
      };

      const { data, error } = await supabase
        .from('complaints')
        .insert([sanitizedData])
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
      setErrors({});

      setTimeout(() => {
        setCurrentPage('my-complaints');
      }, 2000);

    } catch (error) {
      console.error('Submission error:', error);
      setMessage({ 
        text: 'Error submitting complaint. Please try again.', 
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

        <div className="complaint-form">
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              maxLength={100}
              required
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Student ID *</label>
            <input
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              className={errors.studentId ? 'error' : ''}
              maxLength={15}
              required
            />
            {errors.studentId && <span className="error-text">{errors.studentId}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Hostel Block *</label>
              <input
                type="text"
                name="hostelBlock"
                value={formData.hostelBlock}
                onChange={handleChange}
                className={errors.hostelBlock ? 'error' : ''}
                maxLength={50}
                required
              />
              {errors.hostelBlock && <span className="error-text">{errors.hostelBlock}</span>}
            </div>

            <div className="form-group">
              <label>Room Number *</label>
              <input
                type="text"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                className={errors.roomNumber ? 'error' : ''}
                maxLength={20}
                required
              />
              {errors.roomNumber && <span className="error-text">{errors.roomNumber}</span>}
            </div>
          </div>

          <div className="form-group">
            <label>Complaint Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'error' : ''}
              required
            >
              <option value="">Select a category</option>
              <option value="electrical">Electrical</option>
              <option value="plumbing">Plumbing</option>
              <option value="furniture">Furniture</option>
              <option value="others">Others</option>
            </select>
            {errors.category && <span className="error-text">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className={errors.description ? 'error' : ''}
              rows="5"
              maxLength={1000}
              required
            />
            <small className="char-count">
              {formData.description.length}/1000 characters
            </small>
            {errors.description && <span className="error-text">{errors.description}</span>}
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
              onClick={handleSubmit} 
              disabled={loading || Object.keys(errors).some(key => errors[key])}
              className="submit-btn"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplaintForm;