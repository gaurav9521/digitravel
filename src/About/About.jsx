'use client';
import React from 'react';
import { 
  FaPlane, 
  FaPassport, 
  FaHotel, 
  FaUsers, 
  FaHandshake, 
  FaLeaf, 
  FaGlobe, 
  FaStar, 
  FaHandsHelping,
  FaCompass,
  FaCheckCircle
} from 'react-icons/fa';
import './About.css';

const About = () => {
  const features = [
    "Personalized Itineraries – Travel your way, with customized plans tailored just for you.",
    "Unmatched Value – Best-in-class services at competitive rates.",
    "Expert Guidance – Our travel consultants ensure a smooth journey, every step of the way.",
    "Global Reach, Local Touch – Worldwide connections with a personal, customer-first approach.",
    "24/7 Assistance – We’re here for you whenever and wherever you need us.",
  ];
  const coreValues = [
    {
      icon: <FaUsers />,
      title: "Customer-Centric Approach",
      description: "We prioritize our clients' needs and deliver exceptional service with every interaction."
    },
    {
      icon: <FaHandshake />,
      title: "Integrity & Transparency",
      description: "Trust is the foundation of our relationships, ensuring accurate and reliable services."
    },
    {
      icon: <FaGlobe />,
      title: "Innovation",
      description: "We embrace cutting-edge technologies and creative solutions to make travel easier."
    },
    {
      icon: <FaLeaf />,
      title: "Sustainability & Responsibility",
      description: "We promote sustainable travel practices and eco-friendly tourism options."
    },
    {
      icon: <FaHandsHelping />,
      title: "Cultural Sensitivity & Inclusivity",
      description: "We honor the diversity of people, cultures, and destinations."
    },
    {
      icon: <FaStar />,
      title: "Excellence in Service",
      description: "We aim to be the best by delivering consistently high standards of service."
    }
  ];

  return (
    <div className="about-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Enjoy the Vibes
          </h1>
          <p className="hero-subtitle">
            Empowering Group Tours, Elevating Experiences
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="section" id="about">
        <div className="section-container">
          <h2 className="section-title">
            About TripGo
          </h2>
          <p>TripGo is a modern and intuitive web platform dedicated to simplifying the process of planning and managing group travel experiences. Designed specifically for colleges, schools, and corporate teams, TripGo allows users to explore, customize, and book dynamic tour packages with just a few clicks.

We understand the unique needs of educational institutions and organizations when it comes to group travel. Whether it's an educational trip, a college tour, or a company retreat, TripGo brings transparency, convenience, and flexibility to every step of the journey.
</p>
          <div className="about-grid">
            <div className="about-card">
              <div className="card-icon">
                <FaPlane />
              </div>
              <h3 className="card-title">Comprehensive Travel Services</h3>
              <p className="card-content">
                From flight ticketing to visa processing, holiday packages, and exclusive air charter services, we offer end-to-end travel solutions.
              </p>
            </div>

            <div className="about-card">
              <div className="card-icon">
                <FaPassport />
              </div>
              <h3 className="card-title">Global Presence</h3>
              <p className="card-content">
                With a strong presence in India and the UAE, our team of skilled professionals delivers customized solutions worldwide.
              </p>
            </div>

            <div className="about-card">
              <div className="card-icon">
                <FaHotel />
              </div>
              <h3 className="card-title">Personalized Experience</h3>
              <p className="card-content">
                Whether you're a solo traveler, family, or corporation, we ensure every journey is smooth, enjoyable, and memorable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="section vision-mission">
        <div className="section-container">
          <h2 style={{color: '#ff5757'}} className="section-title">
            Vision & Mission
          </h2>
          <div className="vision-mission-grid">
            <div className="about-card">
              <div className="card-icon">
                <FaCompass />
              </div>
              <h3 className="card-title">Our Vision</h3>
              <p className="card-content">
              "To revolutionize group travel experiences by offering smart, affordable, and fully customizable solutions for educational institutions and organizations—making trip planning effortless, enjoyable, and accessible to all."
              </p>
            </div>

            <div className="about-card">
              <div className="card-icon">
                <FaStar />
              </div>
              <h3 className="card-title">Our Mission</h3>
              <p className="card-content">
              To simplify and streamline the process of organizing group tours by offering dynamic, customizable travel packages tailored to the needs of colleges, schools, and corporates.

To enable flexible payment options, including EMI plans, making educational and professional tours more accessible and budget-friendly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="section">
        <div className="section-container">
          <h2 className="section-title">
            Our Core Values
          </h2>
          <div className="values-grid">
            {coreValues.map((value, index) => (
              <div 
                key={index}
                className="value-card"
              >
                <div className="value-icon">
                  {value.icon}
                </div>
                <h3 className="card-title">{value.title}</h3>
                <p className="card-content">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
        <div className='why-chose-us' >
          <h2  className="why-section-title">
          Why Choose TripGo?
          </h2>

          <p>Dynamic Group Packages – Plan tours for colleges, schools, or employee groups with flexible options.</p>
<p>Affordable Travel – Get EMI-based packages to make memorable trips budget-friendly and stress-free.</p>
<p>Smart Planning – Our platform suggests destinations, accommodations, and services tailored to your group’s needs.</p>
<p>Verified Partners – Work with trusted bus providers, cab services, hotel partners, and tour guides through our admin-backed system.</p>
<p>Real-Time Support – We’re here for you 24/7 to ensure smooth coordination before, during, and after your trip.</p>
<p>Your journey begins with TripGo—because travel isn’t just about moving, it’s about creating unforgettable group experiences.</p>
          
          </div>
      </section>

      {/* Quote Section */}
      <section className="quote-section">
        <div className="section-container">
          <p className="quote-text">
            "Travel Smart, Live Smart, Explore More"
          </p>
        </div>
      </section>
    </div>
  );
};

export default About;