import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import './GroupOffer.css';

const GroupOffer = () => {
  // Fetch all documents from the 'Travelpackage' collection
  const [snapshot, loading, error] = useCollection(
    collection(textdb, 'Travelpackage')
  );

  // Reference to the carousel container
  const carouselRef = useRef(null);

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

  // Filter group packages where isOffer === "Yes" and groupTour === "Yes"
  const offerItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => 
      item.isOffer && item.isOffer.toLowerCase() === 'yes' &&
      item.groupTour && item.groupTour.toLowerCase() === 'yes'
    );

  return (
    <div className="group-offer-container">
      <h2 className="group-offer-heading">Special Group Offers</h2>
      <p className="group-offer-subheading">
        Don't miss out on our exclusive group deals!
      </p>

      <div className="group-carousel-wrapper">
        {/* Carousel controls positioned at the top-right */}
        <div className="group-carousel-controls">
          <button onClick={scrollLeft} className="group-carousel-button left">
            &lt;
          </button>
          <button onClick={scrollRight} className="group-carousel-button right">
            &gt;
          </button>
        </div>
        {/* Carousel container */}
        <div className="group-offer-list" ref={carouselRef}>
          {offerItems.map((item) => (
            <Link
              key={item.id}
              to={`/travel-package/${encodeURIComponent(item.slug || item.title)}`}
              className="group-offer-card"
            >
              {item.iconImageUrl && (
                <img
                  src={item.iconImageUrl}
                  alt={item.title}
                  className="travel-offer-image"
                  onError={(e) =>
                    console.error("Image failed to load:", e.target.src)
                  }
                />
              )}
              <div className="group-offer-details">
              <div className="group-offer-row">
                  <p className="group-offer-price">Price: ₹{item.offerPrice}</p>
                  <p className="group-offer-duration">Duration: {item.travelDuration}</p>
                  <p className="group-offer-duration">Departure: {item.departureDate}</p>

                </div>
              </div>
            </Link>
          ))}
          {offerItems.length === 0 && (
            <p>No special offers available at the moment.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupOffer;
