import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { textdb } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './BookAppointment.css';

const BookAppointment = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(textdb, "appointments"), {
        ...formData,
        createdAt: new Date()
      });
      toast.success("Consultation request submitted!");

      setFormData({
        name: '',
        email: '',
        phone: ''
      });

      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error("Error submitting appointment:", error);
      toast.error("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="book-appointment-container">
      <div className="book-appointment-content">
        {/* Left Form Card */}
        <div className="appointment-card">
          <h2 className="form-heading">Plan Your Memorble Moments</h2>
          <p className="appointment-description">
            Excited to explore new destinations? Complete the form and our travel specialists will contact you to craft your ideal trip
          </p>

          <form onSubmit={handleSubmit} className="appointment-form">
            <div className="form-group">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
            </div>

            <div className="form-group">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address"
                required
              />
            </div>

            <div className="form-group">
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number"
                required
              />
            </div>

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "Booking..." : "Request Consultation"}
            </button>
          </form>
        </div>

        {/* Right Side Info & Image */}
        <div className="info-section">
          <div className="info-content">
            <h1 className="main-heading">
              Let's Create Your Group Tours
            </h1>
            <p className="sub-heading">
              From adventurous getaways to educational tours — we personalize every detail for school groups, college trips, and corporate teams.
            </p>
            <div className="clinic-image">
              <img 
                src="https://res.cloudinary.com/du71vrd2o/image/upload/v1744195150/pexels-apasaric-2115367_f4bpmb.jpg"
                alt="Travel Showcase"
              />
              <div className="image-dots"></div>
              <div className="image-stars">
                <span className="star">✦</span>
                <span className="star">✦</span>
                <span className="star">✦</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default BookAppointment;
