import React from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import './TravelInsuranceContent.css';

const TravelInsuranceContent = () => {
  return (
    <div className="ti-content">
      
      <section className="ti-why-matters">
        <h2 className="ti-section-title">Why Travel Insurance Matters</h2>
        <p>
          The right travel insurance policy shields you from financial losses and unforeseen challenges that may arise during your journey. Choosing a suitable plan is crucial. Here’s what to consider when selecting a policy:
        </p>
      </section>
      
      <section className="ti-coverage">
        <h3 className="ti-subtitle">Comprehensive Coverage</h3>
        <ul className="ti-list">
          <li>
            <span className="ti-list-icon">
              <FaCheckCircle />
            </span>
            Medical treatment expenses abroad
          </li>
          <li>
            <span className="ti-list-icon">
              <FaCheckCircle />
            </span>
            Loss of passport or baggage
          </li>
          <li>
            <span className="ti-list-icon">
              <FaCheckCircle />
            </span>
            Theft of valuables
          </li>
          <li>
            <span className="ti-list-icon">
              <FaCheckCircle />
            </span>
            Flight delays or cancellations
          </li>
        </ul>
        <p>
          By purchasing travel insurance online, you can secure yourself against unexpected costs and travel disruptions, ensuring a stress-free experience.
        </p>
      </section>
      
      <section className="ti-info-sections">
        <div className="ti-info-box">
          <h3 className="ti-subtitle">Ideal for Frequent Flyers</h3>
          <p>
            For those who travel frequently, a Multi-Trip Travel Insurance plan is the best choice. Instead of purchasing a new policy for every trip, this plan covers multiple trips throughout the year, offering convenience and cost savings. Depending on the provider, these plans may be categorized into Gold, Silver, or Platinum, based on coverage and premium rates.
          </p>
        </div>
        <div className="ti-info-box">
          <h3 className="ti-subtitle">Destination-Specific Insurance</h3>
          <p>
            Several factors determine the right travel insurance for your trip, including the country you’re visiting, associated risks, and travel distance. Insurance plans for Asian destinations tend to be more affordable compared to those for Europe or North America due to varying healthcare costs and risk factors.
          </p>
        </div>
        <div className="ti-info-box">
          <h3 className="ti-subtitle">Activity-Based Insurance</h3>
          <p>
            Your travel insurance should align with your itinerary. If your trip involves sightseeing or shopping, a standard international travel insurance plan is sufficient. However, if you’re planning adventurous activities such as skiing, scuba diving, or trekking, you may need to upgrade your policy for additional coverage.
          </p>
        </div>
        <div className="ti-info-box">
          <h3 className="ti-subtitle">Coverage for All Age Groups</h3>
          <p>
            Travel insurance is available for everyone, including senior citizens, who may require more extensive medical coverage. Some policies even provide protection for your home while you’re away, ensuring complete peace of mind.
          </p>
        </div>
      </section>
      
    </div>
  );
};

export default TravelInsuranceContent;
