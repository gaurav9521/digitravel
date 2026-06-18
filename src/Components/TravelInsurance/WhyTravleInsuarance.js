import React from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import './WhyTravelInsurance.css';

const WhyTravelInsurance = () => {
  return (
    <div className="why-travel-insurance">
      <section className="why-travel-insurance__section">
        <h2 className="why-travel-insurance__title">Why Choose Us?</h2>
        <ul className="why-travel-insurance__list">
          <li className="why-travel-insurance__list-item">
            <FaCheckCircle className="icon" />
            <span>Coverage from USD 50K to 5 Lacs</span>
          </li>
          <li className="why-travel-insurance__list-item">
            <FaCheckCircle className="icon" />
            <span>Customized Plans for Senior Citizens &amp; Asia-specific travel</span>
          </li>
          <li className="why-travel-insurance__list-item">
            <FaCheckCircle className="icon" />
            <span>Affordable Premiums with Cashless Facilities &amp; No Sub-limits</span>
          </li>
          <li className="why-travel-insurance__list-item">
            <FaCheckCircle className="icon" />
            <span>Compensation for Loss of Luggage &amp; Passport</span>
          </li>
        </ul>
        <p className="why-travel-insurance__text">
          Travel with confidence—secure your journey with the right insurance today!
        </p>
      </section>
    </div>
  );
};

export default WhyTravelInsurance;
