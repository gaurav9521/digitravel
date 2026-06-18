import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import './Cruise.css'; // Updated CSS file

const Cruise = () => {
  // Fetch all cruise packages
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

  // Filter cruise packages where cruise === "Yes"
  const offerItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.cruise === "Yes");

  return (
    <div className="cruise-offer-container">
      <h2 className="cruise-offer-heading">Cruise Offers</h2>
      <p className="cruise-offer-subheading">
        Don't miss out on our exclusive cruise deals!
      </p>

      <div className="cruise-carousel-wrapper">
        {/* Carousel controls positioned at the top-right */}
        <div className="cruise-carousel-controls">
          <button onClick={scrollLeft} className="cruise-carousel-button left">
            &lt;
          </button>
          <button onClick={scrollRight} className="cruise-carousel-button right">
            &gt;
          </button>
        </div>
        {/* Carousel container */}
        <div className="cruise-offer-list" ref={carouselRef}>
          {offerItems.map((item) => (
            <Link
              key={item.id}
              to={`/travel-package/${encodeURIComponent(item.slug || item.title)}`}
              className="cruise-offer-card"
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
              <div className="cruise-offer-details">
                <p className="cruise-offer-name">{item.title}</p>
                <div className="cruise-offer-row">
                  <p className="cruise-offer-price">Price: ₹{item.offerPrice}</p>
                  <p className="cruise-offer-duration">Duration: {item.travelDuration}</p>
                </div>
              </div>
            </Link>
          ))}
          {offerItems.length === 0 && <p>No special offers available at the moment.</p>}
        </div>
      </div>

      {/* "View All" button positioned at the bottom-right */}
      <div className="view-all-container">
        <Link to="/all-cruise-packages" className="view-all-button">
          View All
        </Link>
      </div>
    </div>
  );
};

export default Cruise;
