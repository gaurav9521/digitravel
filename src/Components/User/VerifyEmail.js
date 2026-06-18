// src/components/VerifyEmail.js
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { applyActionCode } from 'firebase/auth';

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (oobCode) {
      applyActionCode(auth, oobCode)
        .then(() => {
          setMessage("Email verified successfully. You can now log in.");
        })
        .catch((err) => {
          setError(err.message);
        });
    } else {
      setError("Invalid verification link.");
    }
  }, [oobCode]);

  return (
    <div className="auth-container">
      <h2>Email Verification</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <Link to="/login">Go to Login</Link>
    </div>
  );
}

export default VerifyEmail;
