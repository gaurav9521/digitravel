import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import './HotelOffer.css'; // Updated CSS file

const HotelOffer = () => {
  // Fetch all travel packages where isOffer is "Yes"
  const [snapshot, loading, error] = useCollection(
    collection(textdb, 'Room')
  );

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

  // Filter travel packages where isOffer === "Yes"
  const offerItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.isOffer === "Yes");

  return (
    <div className="hotel-offer-container">
      <h2 className="hotel-offer-heading">Special Hotel Booking Offers</h2>
      <p className="hotel-offer-subheading">Don't miss out on our exclusive travel deals!</p>

      <div className="travel-carousel-wrapper">
        {/* Carousel controls positioned at the top-right */}
        <div className="travel-carousel-controls">
          <button onClick={scrollLeft} className="travel-carousel-button left">&lt;</button>
          <button onClick={scrollRight} className="travel-carousel-button right">&gt;</button>
        </div>
        {/* Carousel container */}
        <div className="hotel-offer-list" ref={carouselRef}>
          {offerItems.map((item) => (
            <Link
              key={item.id}
              to={`/room/${encodeURIComponent(item.slug || item.title)}`}
              className="hotel-offer-card"
            >
              {item.iconImageUrl && (
                <img
                  src={item.iconImageUrl}
                  alt={item.title}
                  className="hotel-offer-image"
                  onError={(e) => console.error("Image failed to load:", e.target.src)}
                />
              )}
              <div className="hotel-offer-details">
                <p className="hotel-offer-name">{item.title}</p>
                <div className="hotel-offer-row">
                  <p className="hotel-offer-price">Price: ₹{item.offerPrice}</p>
                  <p className="hotel-offer-duration">Duration: {item.travelDuration}</p>
                </div>
              </div>
            </Link>
          ))}
          {offerItems.length === 0 && <p>No special offers available at the moment.</p>}
        </div>
      </div>
    </div>
  );
};

export default HotelOffer;
