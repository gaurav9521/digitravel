import React, { useState, useEffect } from 'react';
import styles from './ForexTextCarousal.module.css';
import { textdb } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';

const slides = [
  { heading: 'Competitive Forex Rates', text: 'for your currency exchange needs' },
  { heading: 'Secure Transactions', text: 'with state-of-the-art security' },
  { heading: 'Hassle-Free Service', text: 'fast and reliable currency conversion' }
];

const ForexTextCarousal = () => {
  const [current, setCurrent] = useState(0);
  const [formData, setFormData] = useState({ fullName: '', email: '', mobile: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(textdb, 'forexInquiries'), formData);
      setSubmitted(true);
      setFormData({ fullName: '', email: '', mobile: '' });
      setTimeout(() => {
        setSubmitted(false);
        setIsSubmitting(false);
      }, 3000);
    } catch (error) {
      console.error('Error saving data:', error);
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.forexContainer}>
      <div className={styles.carouselContainer}>
        <div
          className={styles.carouselSlider}
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div className={styles.carouselSlide} key={index}>
              <h2>{slide.heading}</h2>
              <p>{slide.text}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.inquiryForm}>
        <h2>Get Your Forex Service</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="mobile"
            placeholder="Mobile Number"
            value={formData.mobile}
            onChange={handleChange}
            required
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
          {submitted && (
            <p className={styles.successMessage}>
              Inquiry submitted successfully!
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default ForexTextCarousal;
