import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { textdb } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Vendor.css';

const Vendor = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    state: '',
    mobile: '',
    email: '',
    service: '',
    gstin: '',
    pan: null,
    aadhar: null,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files[0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submitData = {
        ...formData,
        pan: formData.pan ? formData.pan.name : '',
        aadhar: formData.aadhar ? formData.aadhar.name : '',
        createdAt: new Date()
      };

      await addDoc(collection(textdb, "vendors"), submitData);

      toast.success("Vendor registered successfully!");

      setFormData({
        name: '',
        location: '',
        state: '',
        mobile: '',
        email: '',
        service: '',
        gstin: '',
        pan: null,
        aadhar: null,
      });

      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error("Error submitting vendor data:", error);
      toast.error("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="book-appointment-container">
      <div className="book-appointment-content">
        <div className="appointment-card">
          <h2 className="form-heading">Register Vendor</h2>
          <p className="appointment-description">
            Add vendor details to offer services for upcoming tours.
          </p>

          <form onSubmit={handleSubmit} className="appointment-form">
            <div className="form-group">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Vendor Name"
                required
              />
            </div>

            <div className="form-group">
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Vendor Location"
                required
              />
            </div>

            <div className="form-group">
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              >
                <option value="">Select State</option>
                {[
                  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
                  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
                  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
                  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
                  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
                ].map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="Mobile Number"
                required
              />
            </div>

            <div className="form-group">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email ID"
                required
              />
            </div>

            <div className="form-group">
              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
              >
                <option value="">Select Service</option>
                <option value="Hotels">Hotels</option>
                <option value="Transport">Transport</option>
                <option value="Guide">Guide</option>
              </select>
            </div>

            <div className="form-group">
              <label>Upload PAN</label>
              <input
                type="file"
                name="pan"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </div>

            <div className="form-group">
              <label>Upload Aadhar</label>
              <input
                type="file"
                name="aadhar"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </div>

            <div className="form-group">
              <input
                type="text"
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                placeholder="GSTIN (Optional)"
              />
            </div>

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "Registering..." : "Register Vendor"}
            </button>
          </form>
        </div>

        <div className="info-section">
          <div className="info-content">
            <h1 className="main-heading">
              Partner with Us
            </h1>
            <p className="sub-heading">
              Join our network of trusted vendors and grow your travel business.
            </p>
            <div className="clinic-image">
              <img 
                src="https://res.cloudinary.com/du71vrd2o/image/upload/v1744195150/pexels-apasaric-2115367_f4bpmb.jpg"
                alt="Vendor Showcase"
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

export default Vendor;
