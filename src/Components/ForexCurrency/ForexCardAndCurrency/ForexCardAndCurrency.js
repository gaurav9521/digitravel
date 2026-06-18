import React from 'react';
import { FaDollarSign, FaMoneyBillWave, FaExchangeAlt, FaCreditCard } from 'react-icons/fa';
import './ForexCardAndCurrency.css';

const ForexCardAndCurrency = () => {
  // Define each item with an icon, text, and a unique color
  const data = [
    {
      icon: <FaDollarSign />,
      text: "Competitive Forex Rates",
      color: "#27ae60" // Green
    },
    {
      icon: <FaMoneyBillWave />,
      text: "Secure Currency Exchange",
      color: "#2980b9" // Blue
    },
    {
      icon: <FaExchangeAlt />,
      text: "Seamless Currency Conversion",
      color: "#e67e22" // Orange
    },
    {
      icon: <FaCreditCard />,
      text: "Convenient Forex Card Services",
      color: "#8e44ad" // Purple
    }
  ];

  return (
    <div className="forex-wrapper">
      {/* Text Section */}
      <div className="forex-textSection">
        <h2>Forex & Currency Exchange</h2>
        <p>
          Experience hassle-free forex services with our competitive rates and secure currency exchange solutions.
          Whether you need to convert currencies or load your forex card, we offer efficient and reliable services to support your international travel and business needs.
        </p>
        <p>
          Our comprehensive range of forex services is designed to offer convenience, security, and excellent value for money.
          Trust us to manage your currency exchange needs with transparency and dedication.
        </p>
      </div>

      {/* Grid of Forex Service Items */}
      <div className="forex-container">
        {data.map((item, index) => (
          <div className="forex-item" key={index}>
            <div className="forex-icon" style={{ color: item.color }}>
              {item.icon}
            </div>
            <p className="forex-text">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForexCardAndCurrency;
