import React, { useState } from 'react';
import './VisaInquiryForm.css';
import { textdb } from '../../firebase';
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";

const VisaInquiryForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    visaCountry: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for duplicate submissions based on email
    try {
      const inquiryRef = collection(textdb, "visaInquiries");
      const q = query(inquiryRef, where("email", "==", formData.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setError("You have already submitted your inquiry.");
        return;
      }

      await addDoc(inquiryRef, formData);
      setSubmitted(true);
    } catch (err) {
      console.error("Error adding document: ", err);
      setError("Submission failed. Please try again later.");
    }
  };

  if (submitted) {
    return (
      <div className="visaInquiryForm__container">
        <div className="visaInquiryForm__message">
          <h2>We will connect you shortly</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="visaInquiryForm__container">
      <div className="visaInquiryForm__formContainer">
        <form onSubmit={handleSubmit}>
          <h2 className="visaInquiryForm__heading">Visa Inquiry Form</h2>
          {error && <p className="visaInquiryForm__error">{error}</p>}
          <div className="visaInquiryForm__group">
            <label className="visaInquiryForm__label">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="visaInquiryForm__input"
            />
          </div>
          <div className="visaInquiryForm__group">
            <label className="visaInquiryForm__label">Mobile Number</label>
            <input
              type="text"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              required
              className="visaInquiryForm__input"
            />
          </div>
          <div className="visaInquiryForm__group">
            <label className="visaInquiryForm__label">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="visaInquiryForm__input"
            />
          </div>
          <div className="visaInquiryForm__group">
            <label className="visaInquiryForm__label">Visa for which country</label>
            <input
              type="text"
              name="visaCountry"
              value={formData.visaCountry}
              onChange={handleChange}
              required
              className="visaInquiryForm__input"
            />
          </div>
          <button type="submit" className="visaInquiryForm__button">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};

export default VisaInquiryForm;
