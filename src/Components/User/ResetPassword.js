// src/components/ResetPassword.js
import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { confirmPasswordReset } from 'firebase/auth';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  // Password validation: at least 8 characters, one uppercase letter, one special character
  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$&*]).{8,}$/;

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if(newPassword !== confirmNewPassword) {
      return setError("Passwords do not match.");
    }
    if(!passwordRegex.test(newPassword)) {
      return setError("Password must be at least 8 characters long, contain one uppercase letter and one special character.");
    }
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setMessage("Password has been reset successfully!");
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  if(!oobCode) {
    return (
      <div className="auth-container">
        <h2>Invalid Link</h2>
        <p>The password reset link is invalid or expired.</p>
        <Link to="/forgot-password">Request a new link</Link>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <h2>Reset Password</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <form onSubmit={handleResetPassword}>
        <div className="form-group">
          <label>New Password:</label>
          <div className="password-input">
            <input 
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e)=>setNewPassword(e.target.value)}
              required
            />
            <button 
              type="button"
              className="toggle-btn"
              onClick={()=>setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <div className="form-group">
          <label>Confirm New Password:</label>
          <div className="password-input">
            <input 
              type={showConfirmNewPassword ? "text" : "password"}
              value={confirmNewPassword}
              onChange={(e)=>setConfirmNewPassword(e.target.value)}
              required
            />
            <button 
              type="button"
              className="toggle-btn"
              onClick={()=>setShowConfirmNewPassword(!showConfirmNewPassword)}
            >
              {showConfirmNewPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <button type="submit" className="btn">Reset Password</button>
      </form>
      <div className="links">
        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
}

export default ResetPassword;
