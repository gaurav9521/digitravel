import React, { useState, useEffect } from 'react';
// Remove useNavigate if not redirecting after submit from popup
// import { useNavigate } from 'react-router-dom';
import { textdb } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Ensure ToastContainer is in your main App.js
import { FaTimes } from "react-icons/fa"; // Import close icon
import './PopupContact.css'; // We'll create this CSS file

const PopupContact = () => {
  // State to control popup visibility
  const [isVisible, setIsVisible] = useState(false);
  // Remove navigate if not used
  // const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);

  // Effect to show the popup after a delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 3000); // 3000 milliseconds = 3 seconds

    // Cleanup function to clear the timer if the component unmounts
    // before the timer finishes (e.g., user navigates away quickly)
    return () => clearTimeout(timer);
  }, []); // Empty dependency array ensures this runs only once on mount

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
        submittedAt: new Date(), // Use a different field name maybe?
        source: 'Popup Contact Form' // Optional: track source
      });
      toast.success("Consultation request submitted! We'll be in touch.");

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: ''
      });

      // Close the popup after successful submission
      setTimeout(() => {
         setIsVisible(false);
         // Remove navigation or adjust as needed for popup context
         // navigate('/');
      }, 1500); // Keep success message visible briefly

    } catch (error) {
      console.error("Error submitting appointment:", error);
      toast.error("Something went wrong. Please try again.");
      setLoading(false); // Ensure loading is reset on error
    }
    // Don't reset loading here if using setTimeout above
    // setLoading(false);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  // If the popup is not visible, render nothing
  if (!isVisible) {
    return null;
  }

  // Render the popup when visible
  return (
    <div className="popup-overlay">
      <div className="popup-container">
        {/* Close Button */}
        <button onClick={handleClose} className="popup-close-button" aria-label="Close">
          <FaTimes />
        </button>

        <div className="popup-content">
          {/* Left Form Card (Adapted) */}
          <div className="popup-appointment-card">
            <h2 className="popup-form-heading">Plan Your Next Trip</h2>
            <p className="popup-appointment-description">
              Ready for adventure? Fill out the form and our travel experts will contact you shortly.
            </p>

            <form onSubmit={handleSubmit} className="popup-appointment-form">
              <div className="popup-form-group">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                />
              </div>

              <div className="popup-form-group">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  required
                />
              </div>

              <div className="popup-form-group">
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone Number (Optional)"
                  // Consider if phone should be required for a quick contact popup
                  // required
                />
              </div>

              <button type="submit" className="popup-submit-button" disabled={loading}>
                {loading ? "Sending..." : "Request Consultation"}
              </button>
            </form>
          </div>

          {/* Right Side Info & Image (Adapted) */}
          <div className="popup-info-section">
            <div className="popup-info-content">
              <h1 className="popup-main-heading">
                Let's Create Your Dream Vacation
              </h1>
              <p className="popup-sub-heading">
                Tailored journeys, unforgettable experiences.
              </p>
              <div className="popup-image-wrapper">
                <img
                  src="https://res.cloudinary.com/du71vrd2o/image/upload/v1744195150/pexels-apasaric-2115367_f4bpmb.jpg"
                  alt="Travel Showcase"
                  className="popup-showcase-image"
                />
                {/* Optional decorative elements if desired */}
                 {/* <div className="popup-image-dots"></div>
                 <div className="popup-image-stars">
                    <span className="star">✦</span> <span className="star">✦</span> <span className="star">✦</span>
                 </div> */}
              </div>
               <p className="popup-assurance-text">
                 Your details are safe with us. We'll only use them to help plan your trip.
               </p>
            </div>
          </div>
        </div>
      </div>
      {/* IMPORTANT: ToastContainer should ideally be placed ONCE in your top-level App.js or layout */}
      {/* <ToastContainer position="top-right" autoClose={3000} /> */}
    </div>
  );
};

export default PopupContact;