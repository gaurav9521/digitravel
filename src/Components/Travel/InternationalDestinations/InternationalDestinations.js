import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import InternationalDestinationsSkeleton from './InternationalDestinationsSkeleton';
import './InternationalDestinations.css';

const InternationalDestinations = () => {
  const [snapshot, loading, error] = useCollection(
    collection(textdb, 'TravelCategory')
  );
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

  if (loading) return <InternationalDestinationsSkeleton />;
  if (error) return <p>Error loading data: {error.message}</p>;

  const internationalItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.type === 'international');

  return (
    <div className="international-container">
      <h2 className="international-heading">International Destinations</h2>
      <p className="international-subheading">
        Book @1 to lock your package price and pay later
      </p>
      <div className="carousel-wrapper">
        <div className="int-carousel-controls">
          <button onClick={scrollLeft} className="int-carousel-button left">
            &lt;
          </button>
          <button onClick={scrollRight} className="int-carousel-button right">
            &gt;
          </button>
        </div>
        <div className="international-list" ref={carouselRef}>
          {internationalItems.length > 0 ? (
            internationalItems.map((item) => (
              <Link
                key={item.id}
                to={`/categoryPackages/international/${encodeURIComponent(
                  item.name
                )}`}
                className="international-card"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="international-image"
                  />
                )}
                <p className="international-name">{item.name}</p>
              </Link>
            ))
          ) : (
            <p>No International Destinations found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InternationalDestinations;
