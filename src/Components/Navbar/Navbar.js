import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RiAccountBoxFill } from "react-icons/ri";
import { 
  FaHotel, 
  FaUmbrellaBeach, 
  FaUserShield, 
  FaUsers,
  FaBars,
  FaTimes,
  FaEnvelope,
} from 'react-icons/fa';
import './Navbar.css';

// Navigation items
const navbarItems = [
  { name: 'Tour Packages', path: '/tour-packages', icon: <FaUmbrellaBeach /> },
  { name: 'Group Tours', path: '/group-tours', icon: <FaUsers /> },
  { name: 'Hotels', path: '/hotels', icon: <FaHotel /> },
  { name: 'Travel Insurance', path: '/travel-insurance', icon: <FaUserShield /> },
  { name: 'Inquiry', path: '/inquiry', icon: <FaEnvelope /> },
  { name: 'Vendor Registration', path: '/vendor', icon: <RiAccountBoxFill /> },

];

const Navbar = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLinkClick = () => {
    if (isMobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };

  // Show the navbar only after 60px of scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowNavbar(window.scrollY >= 60);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check scroll position on mount

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className={`navbar ${showNavbar ? 'visible' : ''}`}>
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo">
          <Link to="/" onClick={handleLinkClick}>
            <img 
              src="https://res.cloudinary.com/dd8cg94ku/image/upload/v1748423758/TripGo_3_rzevc4.png" 
              alt="Logo" 
            />
          </Link>
        </div>

        {/* Hamburger Menu Toggle */}
        <div className={`navbar-toggle ${isMobileMenuOpen ? 'active' : ''}`} onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Navigation Links */}
        <nav className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          {navbarItems.map(item => (
            item.external ? (
              <a
                key={item.name}
                href={item.path}
                className="navbar-item"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
              >
                {item.icon} <span>{item.name}</span>
              </a>
            ) : (
              <Link
                key={item.name}
                to={item.path}
                className={`navbar-item ${location.pathname.startsWith(item.path) ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                {item.icon} <span>{item.name}</span>
              </Link>
            )
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
