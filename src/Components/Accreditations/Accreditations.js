import React from 'react';
import './Accreditations.css'; // We'll create this CSS file next

const Accreditations = () => {
  // Define the image URLs
  const logoUrl1 = "https://res.cloudinary.com/ddkyeuhk8/image/upload/v1744781680/ecfcbaqhpxsihydzgrlo.jpg";
  const logoUrl2 = "https://res.cloudinary.com/ddkyeuhk8/image/upload/v1744781680/ieq9fknj3svxmgxjbllo.jpg";
  const logoUrl3 = "https://res.cloudinary.com/ddkyeuhk8/image/upload/v1745313010/dwxkbvwkkaprwwa2nztn.png";

 

  return (
    <div className="accreditations-section">
      <h2>Accreditations & Certifications</h2>
      <div className="accreditations-images">
        {/* First Logo */}
        <img
          src={logoUrl1}
          alt="Accreditation Logo 1" // Important for accessibility! Describe the logo briefly
          className="accreditation-logo"
        />

        {/* Second Logo */}
        <img
          src={logoUrl2}
          alt="Accreditation Logo 2" // Important for accessibility!
          className="accreditation-logo"
        />
        <img
          src={logoUrl3}
          alt="Accreditation Logo 3" // Important for accessibility!
          className="accreditation-logo"
        />

      
       
      </div>
    </div>
  );
};

export default Accreditations;