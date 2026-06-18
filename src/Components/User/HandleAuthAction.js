import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { applyActionCode, confirmPasswordReset } from 'firebase/auth';

function HandleAuthAction() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode'); // Identifies action type
  const oobCode = searchParams.get('oobCode'); // The verification/reset code

  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!oobCode) {
      setError("Invalid or expired link.");
    } else if (mode === 'verifyEmail') {
      // Handle email verification
      applyActionCode(auth, oobCode)
        .then(() => setMessage("Email verified successfully. You can now log in."))
        .catch((err) => setError(err.message));
    }
  }, [mode, oobCode]);

  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$&*]).{8,}$/;

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmNewPassword) {
      return setError("Passwords do not match.");
    }
    if (!passwordRegex.test(newPassword)) {
      return setError("Password must be at least 8 characters long, contain one uppercase letter, and one special character.");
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

  return (
    <div className="auth-container">
      <h2>{mode === 'verifyEmail' ? 'Email Verification' : 'Reset Password'}</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {mode === 'resetPassword' && (
        <form onSubmit={handleResetPassword}>
          <div className="form-group">
            <label>New Password:</label>
            <div className="password-input">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowNewPassword(!showNewPassword)}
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
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
              >
                {showConfirmNewPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button type="submit" className="btn">Reset Password</button>
        </form>
      )}

      <div className="links">
        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
}

export default HandleAuthAction;
