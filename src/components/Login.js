// components/Login.js - Modern Split-Screen Design
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { validators } from '../utils/inputValidators';
import { loginRateLimiter } from '../utils/rateLimiter';
import { Turnstile } from "@marsidev/react-turnstile";
import { useRef } from "react";



import './Login.css';

function Login() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const turnstileRef = useRef(null);

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    
    if (value) {
      const error = validators.email(value);
      setErrors(prev => ({ ...prev, email: error }));
    } else {
      setErrors(prev => ({ ...prev, email: null }));
    }
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    
    if (isSignUp && value) {
      const error = validators.password(value);
      setErrors(prev => ({ ...prev, password: error }));
      
      // Check confirm password match
      if (confirmPassword && value !== confirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      } else if (confirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: null }));
      }
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    
    if (isSignUp) {
      if (value !== password) {
        setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      } else {
        setErrors(prev => ({ ...prev, confirmPassword: null }));
      }
    }
  };

  const handleEmailLogin = async (e) => {
  e.preventDefault();
  
  // ✅ Check rate limit
  if (!loginRateLimiter.isAllowed(email)) {
    const waitTime = loginRateLimiter.getRemainingTime(email);
    setMessage({ 
      text: `Too many login attempts. Please wait ${Math.ceil(waitTime / 60)} minutes.`, 
      type: 'error' 
    });
    return;
  }
}

  const validateForm = () => {
    const newErrors = {};
    
    // Email validation
    const emailError = validators.email(email);
    if (emailError) newErrors.email = emailError;
    
    // Password validation
    if (isSignUp) {
      const passwordError = validators.password(password);
      if (passwordError) newErrors.password = passwordError;
      
      // Confirm password validation
      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      if (!confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      }
    } else {
      // For login, just check if password exists
      if (!password || password.length < 6) {
        newErrors.password = 'Password is required (minimum 6 characters)';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setMessage({ 
        text: 'Please fix the errors in the form', 
        type: 'error' 
      });
      return;
    }
    if (!isSignUp) {
      if (!loginRateLimiter.isAllowed(email)) {
        const waitTime = loginRateLimiter.getRemainingTime(email);
        setMessage({ 
          text: `Too many login attempts. Please wait ${Math.ceil(waitTime / 60)} minutes.`, 
          type: 'error' 
        });
        return;
      }
    }
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
  
      if (!captchaToken) {
      
      turnstileRef.current?.reset();
      setMessage({
        text: "Verification expired. Please try again.",
        type: "error",
      });
      setLoading(false);
      return;
    }


  if (isSignUp) {
    const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password: password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              email_verified: false
            }
          }
        });

    if (error) throw error;
        
        setMessage({ 
          text: 'Success! You can now logged in with this email.', 
          type: 'success' 
        });

        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setErrors({});
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: password,
      options: {
        captchaToken,
      },
    });

    if (error) throw error;
    setMessage({ text: 'Login successful!', type: 'success' });

    console.log("Login successful");
  }
} catch (error) {
  console.error('Auth error:', error);
      
      // User-friendly error messages
      let errorMessage = error.message;
      
      if (error.message.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (error.message.includes('Email not confirmed')) {
        errorMessage = 'Please verify your email before logging in.';
      } else if (error.message.includes('User already registered')) {
        errorMessage = 'This email is already registered. Please login instead.';
      }
      
      setMessage({ text: errorMessage, type: 'error' });
} finally {
  // ✅ Turnstile tokens are one-time use
  setCaptchaToken(null);
  setLoading(false);
}

  };

const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setMessage({ text: '', type: '' });
    setErrors({});
    setPassword('');
    setConfirmPassword('');
  };

  // Password strength indicator
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { strength: 0, label: '', color: '' };
    
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[!@#$%^&*]/.test(pwd)) strength++;
    
    const levels = [
      { strength: 0, label: 'Very Weak', color: '#ef4444' },
      { strength: 1, label: 'Weak', color: '#f97316' },
      { strength: 2, label: 'Fair', color: '#eab308' },
      { strength: 3, label: 'Good', color: '#84cc16' },
      { strength: 4, label: 'Strong', color: '#22c55e' },
      { strength: 5, label: 'Very Strong', color: '#10b981' }
    ];
    
    return levels[strength];
  };

  const passwordStrength = isSignUp ? getPasswordStrength(password) : null;

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">Hostel Complaint System</h1>
          <p className="login-subtitle">Universiti Sains Malaysia</p>
        </div>

        <h2 className="auth-mode-title">
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h2>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleAuth} className="login-form">
          {/* Email Field */}
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Enter Email"
              className={errors.email ? 'error' : ''}
              required
              autoComplete="email"
            />
            {errors.email && (
              <span className="error-text">{errors.email}</span>
            )}
            {isSignUp && !errors.email && email && (
              <span className="success-text">✓ Valid email</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label>Password *</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                placeholder={isSignUp ? 'Create a strong password' : 'Enter your password'}
                className={errors.password ? 'error' : ''}
                required
                minLength={isSignUp ? 8 : 6}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <span className="error-text">{errors.password}</span>
            )}
            
            {/* Password Strength Indicator (Sign Up Only) */}
            {isSignUp && password && !errors.password && (
              <div className="password-strength">
                <div className="strength-bar-container">
                  <div 
                    className="strength-bar" 
                    style={{ 
                      width: `${(passwordStrength.strength / 5) * 100}%`,
                      backgroundColor: passwordStrength.color
                    }}
                  />
                </div>
                <span 
                  className="strength-label"
                  style={{ color: passwordStrength.color }}
                >
                  {passwordStrength.label}
                </span>
              </div>
            )}
            
            {/* Password Requirements (Sign Up Only) */}
            {isSignUp && (
              <div className="password-requirements">
                <p className="requirements-title">Password must contain:</p>
                <ul>
                  <li className={password.length >= 8 ? 'valid' : ''}>
                    {password.length >= 8 ? '✓' : '○'} At least 8 characters
                  </li>
                  <li className={/[A-Z]/.test(password) ? 'valid' : ''}>
                    {/[A-Z]/.test(password) ? '✓' : '○'} One uppercase letter
                  </li>
                  <li className={/[a-z]/.test(password) ? 'valid' : ''}>
                    {/[a-z]/.test(password) ? '✓' : '○'} One lowercase letter
                  </li>
                  <li className={/[0-9]/.test(password) ? 'valid' : ''}>
                    {/[0-9]/.test(password) ? '✓' : '○'} One number
                  </li>
                  <li className={/[!@#$%^&*]/.test(password) ? 'valid' : ''}>
                    {/[!@#$%^&*]/.test(password) ? '✓' : '○'} One special character (!@#$%^&*)
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Confirm Password Field (Sign Up Only) */}
          {isSignUp && (
            <div className="form-group">
              <label>Confirm Password *</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  placeholder="Re-enter your password"
                  className={errors.confirmPassword ? 'error' : ''}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="error-text">{errors.confirmPassword}</span>
              )}
              {!errors.confirmPassword && confirmPassword && password === confirmPassword && (
                <span className="success-text">✓ Passwords match</span>
              )}
            </div>
          )}
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.REACT_APP_TURNSTILE_SITE_KEY}
              onSuccess={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken(null)}
              options={{ theme: "light" }}
            />



            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Login Now'}
            </button>
          </form>

          

          <div className="toggle-auth">
          <p>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={toggleMode}
              className="toggle-btn"
            >
              {isSignUp ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>

        
      </div>
      </div>
    
  );
}

export default Login;