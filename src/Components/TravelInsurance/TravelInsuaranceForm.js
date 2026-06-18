import React, { useState } from "react";
import { textdb } from "../firebase"; // Ensure Firebase is configured
import { collection, addDoc } from "firebase/firestore";
import "./TravelInsuranceForm.css"; // External CSS

const TravelInsuranceForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await addDoc(collection(textdb, "travelInsuranceInquiries"), formData);
      setSubmitted(true);
      setFormData({ fullName: "", email: "", mobile: "" });

      setTimeout(() => {
        setSubmitted(false);
        setIsSubmitting(false);
      }, 3000); // Reset after 3 seconds
    } catch (error) {
      console.error("Error saving data:", error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="travel-insurance-container">
      <div className="travel-insurance-form">
        <h2>Get Travel Insurance</h2>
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
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
          {submitted && <p className="success-message">Inquiry submitted successfully!</p>}
        </form>
      </div>
      <div className="ti-intro">
        <p>
          Traveling is an exciting and enriching experience—it’s your chance to explore, unwind, and create unforgettable memories. However, unexpected situations can arise that may disrupt your trip. Imagine falling ill in a foreign country where medical expenses can be exorbitant. While you may have planned for various contingencies, unforeseen medical emergencies can occur at any time. This is where travel medical insurance becomes essential, offering you financial protection and peace of mind.
        </p>
      </div>
    </div>
  );
};

export default TravelInsuranceForm;
