import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import './FlightHome.css'; // Updated CSS file

const FlightHome = () => {
  // Fetch all documents from the "Rooms" collection
  const [snapshot, loading, error] = useCollection(collection(textdb, 'Flights'));

  // Reference to the carousel container
  const carouselRef = useRef(null);

  // Scroll the carousel left/right by 300px on button click
  const scrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  if (loading) return <p>Loading offers...</p>;
  if (error) return <p>Error loading data: {error.message}</p>;

  // Map all documents without filtering
  const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  return (
    <div className="flight-home-container">
      <h2 className="flight-home-heading">Explore Flights </h2>
      <p className="flight-home-subheading">Wide Range Of flights</p>

      <div className="travel-carousel-wrapper">
        {/* Carousel controls positioned at the top-right */}
        <div className="travel-carousel-controls">
          <button onClick={scrollLeft} className="travel-carousel-button left">&lt;</button>
          <button onClick={scrollRight} className="travel-carousel-button right">&gt;</button>
        </div>
        {/* Carousel container */}
        <div className="flight-home-list" ref={carouselRef}>
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/flight/${encodeURIComponent(item.slug || item.title)}`}
              className="flight-home-card"
            >
              {item.iconUrl && (
  <img
    src={item.iconUrl}
    alt={item.title}
    className="flight-offer-image"
    onError={(e) => console.error("Image failed to load:", e.target.src)}
  />
)}
              <div className="flight-home-details">
                <p className="flight-home-name">{item.title}</p>
                {/* <div className="flight-home-row">
                  <p className="flight-home-price">Price: ₹{item.offerPrice}</p>
                  <p className="flight-home-duration">Duration: {item.travelDuration}</p>
                </div> */}
              </div>
            </Link>
          ))}
          {items.length === 0 && <p>No special offers available at the moment.</p>}
        </div>
      </div>
    </div>
  );
};

export default FlightHome;
