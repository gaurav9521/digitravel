import React from 'react';
import { 
  FaMedkit, 
  FaTooth, 
  FaSuitcaseRolling, 
  FaIdCard, 
  FaUserInjured, 
  FaAmbulance 
} from 'react-icons/fa';
import './TravelInsuranceBenefits.css';

const TravelInsuranceBenefits = () => {
  return (
    <section className="travel-insurance-benefits">
      <h2 className="benefits-title">
        Travel Insurance Policy Coverage – Key Benefits
      </h2>
      <div className="benefits-grid">
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaMedkit color="#e74c3c" />
          </div>
          <h3 className="benefit-title">Medical Expenses</h3>
          <p className="benefit-text">
            Covers hospitalization due to illness or injury
          </p>
        </div>
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaTooth color="#e67e22" />
          </div>
          <h3 className="benefit-title">Dental Expenses</h3>
          <p className="benefit-text">
            Covers expenses on dental treatment when abroad
          </p>
        </div>
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaSuitcaseRolling color="#16a085" />
          </div>
          <h3 className="benefit-title">Loss of Checked-In Baggage</h3>
          <p className="benefit-text">
            Get compensation for loss of your baggage
          </p>
        </div>
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaIdCard color="#2980b9" />
          </div>
          <h3 className="benefit-title">Loss of Passport</h3>
          <p className="benefit-text">
            Get compensated for expenses incurred in obtaining a duplicate passport
          </p>
        </div>
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaUserInjured color="#8e44ad" />
          </div>
          <h3 className="benefit-title">Personal Accident</h3>
          <p className="benefit-text">
            Get covered for expenses incurred due to personal accident
          </p>
        </div>
        <div className="benefit-card">
          <div className="benefit-icon">
            <FaAmbulance color="#c0392b" />
          </div>
          <h3 className="benefit-title">Emergency OPD Expenses</h3>
          <p className="benefit-text">
            Covers emergency outpatient expenses
          </p>
        </div>
      </div>
    </section>
  );
};

export default TravelInsuranceBenefits;
