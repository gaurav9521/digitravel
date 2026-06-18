// src/components/Register.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, textdb } from '../firebase';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import './Register.css'; // Import the CSS for styling

function Register() {
  const [name, setName] = useState(''); // New state for name
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();
  const provider = new GoogleAuthProvider();

  // Password validation: at least 8 characters, one uppercase letter, one special character
  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$&*]).{8,}$/;

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (!passwordRegex.test(password)) {
      return setError(
        "Password must be at least 8 characters long, contain one uppercase letter and one special character."
      );
    }
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      // Save user data to "users" collection in Firestore
      await setDoc(doc(textdb, "users", user.uid), {
        name: name,
        email: email,
        createdAt: new Date(),
      });
      // Send email verification with custom redirect URL:
      const actionCodeSettings = {
        url: window.location.origin + '/verify-email',
        handleCodeInApp: true,
      };
      await sendEmailVerification(user, actionCodeSettings);
      setMessage("Registration successful! A verification email has been sent to your address.");
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      const { user } = await signInWithPopup(auth, provider);
      // Save user data to "users" collection in Firestore
      await setDoc(doc(textdb, "users", user.uid), {
        name: user.displayName || "",
        email: user.email,
        createdAt: new Date(),
      });
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <form onSubmit={handleRegister}>
        {/* New Name input field */}
        <div className="form-group">
          <label>Name:</label>
          <div className="input-wrapper">
            <i className="fas fa-user input-icon"></i>
            <input 
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label>Email:</label>
          <div className="input-wrapper">
            <i className="fas fa-envelope input-icon"></i>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label>Password:</label>
          <div className="input-wrapper password-input">
            <i className="fas fa-lock input-icon"></i>
            <input 
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button 
              type="button"
              className="toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <div className="form-group">
          <label>Confirm Password:</label>
          <div className="input-wrapper password-input">
            <i className="fas fa-lock input-icon"></i>
            <input 
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button 
              type="button"
              className="toggle-btn"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <button type="submit" className="btn">Register</button>
      </form>
      <button onClick={handleGoogleSignUp} className="btn google-btn">
        <i className="fab fa-google"></i>
        Sign up with Google
      </button>
      <div className="links">
        <Link to="/login">Already have an account? Login</Link>
      </div>
    </div>
  );
}

export default Register;
