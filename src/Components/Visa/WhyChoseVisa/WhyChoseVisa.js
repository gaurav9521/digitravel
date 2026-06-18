import React from 'react';
import {
  FaRegBuilding,
  FaStar,
  FaSuitcase,
  FaHeadset,
  FaCalendarCheck,
  FaTruck,
  FaPhoneAlt,
  FaUserTie
} from 'react-icons/fa';
import './WhyChoseVisa.css';

const WhyChoseVisa = () => {
  // Define each item with an icon, text, and a unique color
  const data = [
    {
      icon: <FaRegBuilding />,
      text: "REGISTERED WITH ALL CONSULATES & EMBASSIES",
      color: "#1abc9c" // Turquoise
    },
    {
      icon: <FaStar />,
      text: "QUALITY SERVICE & EXCLUSIVE RATES",
      color: "#f39c12" // Orange
    },
    {
      icon: <FaSuitcase />,
      text: "VALUE-ADDED SERVICES LIKE TRAVEL INSURANCE, OK TO BOARD AND MEET & GREET",
      color: "#3498db" // Blue
    },
    {
      icon: <FaHeadset />,
      text: "DEDICATED CONTACT CENTER",
      color: "#9b59b6" // Purple
    },
    {
      icon: <FaCalendarCheck />,
      text: "36+ YEARS OF VISA EXPERIENCE",
      color: "#e74c3c" // Red
    },
    {
      icon: <FaTruck />,
      text: "PICK & DROP SERVICE OF DOCUMENTS",
      color: "#2ecc71" // Green
    },
    {
      icon: <FaPhoneAlt />,
      text: "24X7 EMERGENCY SUPPORT",
      color: "#e67e22" // Dark Orange
    },
    {
      icon: <FaUserTie />,
      text: "55+ VISA EXPERTISE",
      color: "#34495e" // Dark Blue
    }
  ];

  return (
    <div className="whyChoseVisa-wrapper">
      {/* Heading and descriptive text */}
      <div className="whyChoseVisa-textSection">
        <h2>Why Choose Us</h2>
        <p>
          At Cunnected Visas, we are dedicated to delivering the highest standards of service 
          to our clients. Our mission is to simplify the visa application process, ensuring 
          it is hassle-free and efficient. Trust us as your travel partner, and experience 
          the exceptional expertise of a true leader in visa services.
        </p>
        <p>
          Cunnected Visas recognizes 
          that each country has unique requirements, fees, and processing times for Indian 
          residents traveling abroad. Our team of experts provides up-to-date information 
          on visa regulations and specifications for each destination, ensuring our clients 
          receive the most accurate and current information available.
        </p>
        <p>
          As a pioneer in visa services, we are committed to offering innovative solutions 
          tailored to our clients' needs. We believe in providing personalized services 
          that address the unique requirements of our clients, whether for business travel, 
          tourism, or education.
        </p>
      </div>

      {/* Icons Grid */}
      <div className="whyChoseVisa-container">
        {data.map((item, index) => (
          <div className="whyChoseVisa-item" key={index}>
            <div className="whyChoseVisa-icon" style={{ color: item.color }}>
              {item.icon}
            </div>
            <p className="whyChoseVisa-text">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhyChoseVisa;
