import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import './HotelHome.css'; // Updated CSS file

const HotelHome = () => {
  // Fetch all documents from the "Rooms" collection
  const [snapshot, loading, error] = useCollection(collection(textdb, 'Rooms'));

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
    <div className="hotel-home-container">
      <h2 className="hotel-home-heading">Explore Hotels Room</h2>
      <p className="hotel-home-subheading">Wide Range Of Hotels</p>

      <div className="travel-carousel-wrapper">
        {/* Carousel controls positioned at the top-right */}
        <div className="travel-carousel-controls">
          <button onClick={scrollLeft} className="travel-carousel-button left">&lt;</button>
          <button onClick={scrollRight} className="travel-carousel-button right">&gt;</button>
        </div>
        {/* Carousel container */}
        <div className="hotel-home-list" ref={carouselRef}>
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/room/${encodeURIComponent(item.slug || item.title)}`}
              className="hotel-home-card"
            >
              {item.iconImageUrl && (
                <img
                  src={item.iconImageUrl}
                  alt={item.title}
                  className="hotel-home-image"
                  onError={(e) => console.error("Image failed to load:", e.target.src)}
                />
              )}
              <div className="hotel-home-details">
                <p className="hotel-home-name">{item.title}</p>
                <div className="hotel-home-row">
                  <p className="hotel-home-price">Price: ₹{item.offerPrice}</p>
                  <p className="hotel-home-duration">Duration: {item.travelDuration}</p>
                </div>
              </div>
            </Link>
          ))}
          {items.length === 0 && <p>No special offers available at the moment.</p>}
        </div>
      </div>
    </div>
  );
};

export default HotelHome;
