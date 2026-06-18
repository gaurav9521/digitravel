import React from 'react';
import { 
  FaMedkit, 
  FaTooth, 
  FaSuitcaseRolling, 
  FaIdCard, 
  FaUserInjured, 
  FaAmbulance 
} from 'react-icons/fa';
import './TravelInsurance.css';

const TravelInsurance = () => {
  return (
    <div className="container">
      <header className="header">
        <h1>TRAVEL INSURANCE</h1>
      </header>
      
      <section className="intro">
        <p>
          Traveling is an exciting and enriching experience—it’s your chance to explore, unwind, and create unforgettable memories. However, unexpected situations can arise that may disrupt your trip. Imagine falling ill in a foreign country where medical expenses can be exorbitant. While you may have planned for various contingencies, unforeseen medical emergencies can occur at any time. This is where travel medical insurance becomes essential, offering you financial protection and peace of mind.
        </p>
      </section>
      
      <section className="why-matters">
        <h2>Why Travel Insurance Matters</h2>
        <p>
          The right travel insurance policy shields you from financial losses and unforeseen challenges that may arise during your journey. Choosing a suitable plan is crucial. Here’s what to consider when selecting a policy:
        </p>
      </section>
      
      <section className="coverage">
        <h3>Comprehensive Coverage</h3>
        <ul>
          <li>Medical treatment expenses abroad</li>
          <li>Loss of passport or baggage</li>
          <li>Theft of valuables</li>
          <li>Flight delays or cancellations</li>
        </ul>
        <p>
          By purchasing travel insurance online, you can secure yourself against unexpected costs and travel disruptions, ensuring a stress-free experience.
        </p>
      </section>
      
      <section className="info-sections">
        <div className="info">
          <h3>Ideal for Frequent Flyers</h3>
          <p>
            For those who travel frequently, a Multi-Trip Travel Insurance plan is the best choice. Instead of purchasing a new policy for every trip, this plan covers multiple trips throughout the year, offering convenience and cost savings. Depending on the provider, these plans may be categorized into Gold, Silver, or Platinum, based on coverage and premium rates.
          </p>
        </div>
        <div className="info">
          <h3>Destination-Specific Insurance</h3>
          <p>
            Several factors determine the right travel insurance for your trip, including the country you’re visiting, associated risks, and travel distance. Insurance plans for Asian destinations tend to be more affordable compared to those for Europe or North America due to varying healthcare costs and risk factors.
          </p>
        </div>
        <div className="info">
          <h3>Activity-Based Insurance</h3>
          <p>
            Your travel insurance should align with your itinerary. If your trip involves sightseeing or shopping, a standard international travel insurance plan is sufficient. However, if you’re planning adventurous activities such as skiing, scuba diving, or trekking, you may need to upgrade your policy for additional coverage.
          </p>
        </div>
        <div className="info">
          <h3>Coverage for All Age Groups</h3>
          <p>
            Travel insurance is available for everyone, including senior citizens, who may require more extensive medical coverage. Some policies even provide protection for your home while you’re away, ensuring complete peace of mind.
          </p>
        </div>
      </section>
      
      <section className="why-choose-us">
        <h2>Why Choose Us?</h2>
        <ul>
          <li>Coverage from USD 50K to 5 Lacs</li>
          <li>Customized Plans for Senior Citizens & Asia-specific travel</li>
          <li>Affordable Premiums with Cashless Facilities & No Sub-limits</li>
          <li>Compensation for Loss of Luggage & Passport</li>
        </ul>
        <p>
          Travel with confidence—secure your journey with the right insurance today!
        </p>
      </section>
      
      <section className="policy-coverage">
        <h2>Travel Insurance Policy Coverage – Key Benefits</h2>
        <div className="coverage-cards">
          <div className="card">
            <div className="icon">
              <FaMedkit size={48} color="#e74c3c" />
            </div>
            <h3>Medical Expenses</h3>
            <p>Covers hospitalization due to illness or injury</p>
          </div>
          <div className="card">
            <div className="icon">
              <FaTooth size={48} color="#e67e22" />
            </div>
            <h3>Dental Expenses</h3>
            <p>Covers expenses on dental treatment when abroad</p>
          </div>
          <div className="card">
            <div className="icon">
              <FaSuitcaseRolling size={48} color="#16a085" />
            </div>
            <h3>Loss of Checked-In Baggage</h3>
            <p>Get compensation for loss of your baggage</p>
          </div>
          <div className="card">
            <div className="icon">
              <FaIdCard size={48} color="#2980b9" />
            </div>
            <h3>Loss of Passport</h3>
            <p>Get compensated for expenses incurred in obtaining a duplicate passport</p>
          </div>
          <div className="card">
            <div className="icon">
              <FaUserInjured size={48} color="#8e44ad" />
            </div>
            <h3>Personal Accident</h3>
            <p>Get covered for expenses incurred due to personal accident</p>
          </div>
          <div className="card">
            <div className="icon">
              <FaAmbulance size={48} color="#c0392b" />
            </div>
            <h3>Emergency OPD Expenses</h3>
            <p>Covers emergency outpatient expenses</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TravelInsurance;
