import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaPlane, 
  FaHotel, 
  FaUmbrellaBeach, 
  FaUserShield, 
  FaUsers,
  FaFacebookF,
  FaInstagram,
} from 'react-icons/fa';
import './Footer.css';

const footerLinks = [
  { name: 'Flights', path: '/flights', icon: <FaPlane /> },
  { name: 'Hotels', path: '/hotels', icon: <FaHotel /> },
  { name: 'Tour Packages', path: '/tour-packages', icon: <FaUmbrellaBeach /> },
  { name: 'Travel Insurance', path: '/travel-insurance', icon: <FaUserShield /> },
  { name: 'Group Tours', path: '/group-tours', icon: <FaUsers /> },
  { name: 'About Us', path: '/about', icon: <FaUserShield /> }
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-overlay">
        <div className="footer-content">
          {/* Footer Links */}
          <div className="footer-section footer-links">
            {footerLinks.map((link, index) => (
              <Link key={index} to={link.path} className="footer-link">
                {link.icon} <span>{link.name}</span>
              </Link>
            ))}
          </div>
          {/* Contact Information */}
          <div className="footer-section footer-contact">
            <h3>Contact Us</h3>
            <p>Room A 201 , First Floor Apex Institute of Technology , Rampur </p>
            <p>Phone: +91 9690123472</p>
            <p>Email: pk9690123472@gmail.com</p>
            <p>Email: support@cunnected.com</p>

          </div>
          {/* Social Media */}
          <div className="footer-section footer-social">
            <h3>Follow Us</h3>
            <div className="social-icons">
              <a href="https://www.facebook.com/profile.php?id=100021103424762" target="_blank" rel="noopener noreferrer">
                <FaFacebookF />
              </a>
              <a href="https://www.instagram.com/yr_shrivastav?utm_source=qr&igsh=d3R2am5sbW1wOWJw" target="_blank" rel="noopener noreferrer">
                <FaInstagram />
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} TripGo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
