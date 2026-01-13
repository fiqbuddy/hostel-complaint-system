// utils/inputValidator.js

export const validators = {
  // Email validation
  email: (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(value)) {
      return 'Invalid email format';
    }
    
    return null;
  },

  // Name validation (no special characters)
  name: (value) => {
    const regex = /^[a-zA-Z\s'-]+$/;
    if (!value || value.trim().length < 2) {
      return 'Name must be at least 2 characters';
    }
    if (value.length > 100) {
      return 'Name must not exceed 100 characters';
    }
    if (!regex.test(value)) {
      return 'Name can only contain letters, spaces, hyphens and apostrophes';
    }
    return null;
  },

  // Student ID validation
  studentId: (value) => {
    const regex = /^[A-Z0-9]{6,15}$/i;
    if (!regex.test(value)) {
      return 'Invalid Student ID format (6-15 alphanumeric characters)';
    }
    return null;
  },

  // Hostel block validation
  hostelBlock: (value) => {
    const regex = /^[A-Za-z0-9\s-]+$/;
    if (!value || value.trim().length < 1) {
      return 'Hostel block is required';
    }
    if (value.length > 50) {
      return 'Hostel block must not exceed 50 characters';
    }
    if (!regex.test(value)) {
      return 'Invalid hostel block format';
    }
    return null;
  },

  // Room number validation
  roomNumber: (value) => {
    const regex = /^[A-Za-z0-9-]+$/;
    if (!value || value.trim().length < 1) {
      return 'Room number is required';
    }
    if (value.length > 20) {
      return 'Room number must not exceed 20 characters';
    }
    if (!regex.test(value)) {
      return 'Invalid room number format';
    }
    return null;
  },

  // Description validation (prevent XSS)
  description: (value) => {
    if (!value || value.trim().length < 10) {
      return 'Description must be at least 10 characters';
    }
    if (value.length > 1000) {
      return 'Description must not exceed 1000 characters';
    }
    // Check for suspicious script tags or HTML
    const dangerousPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi, // onclick, onload, etc.
      /<embed/gi,
      /<object/gi
    ];
    
    for (const pattern of dangerousPatterns) {
      if (pattern.test(value)) {
        return 'Description contains invalid content';
      }
    }
    return null;
  },


  // Password validation
  password: (value) => {
    if (value.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (value.length > 128) {
      return 'Password must not exceed 128 characters';
    }
    if (!/[A-Z]/.test(value)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(value)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!/[0-9]/.test(value)) {
      return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*]/.test(value)) {
      return 'Password must contain at least one special character (!@#$%^&*)';
    }
    return null;
  }
};

// Sanitize output to prevent XSS
export const sanitizeOutput = (text) => {
  if (!text) return '';
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  
  return String(text).replace(/[&<>"'/]/g, (char) => map[char]);
};

// Validate all form data at once
export const validateComplaintForm = (formData) => {
  const errors = {};
  
  const nameError = validators.name(formData.name);
  if (nameError) errors.name = nameError;
  
  const studentIdError = validators.studentId(formData.studentId);
  if (studentIdError) errors.studentId = studentIdError;
  
  const hostelBlockError = validators.hostelBlock(formData.hostelBlock);
  if (hostelBlockError) errors.hostelBlock = hostelBlockError;
  
  const roomNumberError = validators.roomNumber(formData.roomNumber);
  if (roomNumberError) errors.roomNumber = roomNumberError;
  
  const categoryError = validators.category(formData.category);
  if (categoryError) errors.category = categoryError;
  
  const descriptionError = validators.description(formData.description);
  if (descriptionError) errors.description = descriptionError;
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};