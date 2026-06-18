// VisaFreeDestinations.js
import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { textdb } from '../../firebase';
import VisaFreeDestinationsSkeleton from './VisaFreeDestinationsSkeleton';
import './VisaFreeDestinations.css';

const VisaFreeDestinations = () => {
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

  if (loading) return <VisaFreeDestinationsSkeleton />;
  if (error) return <p>Error loading data: {error.message}</p>;

  const visaFreeItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.type === 'visaFree');

  return (
    <div className="visa-free-container">
      <h2 className="visa-free-heading">Visa-free Destination</h2>
      <p className="visa-free-subheading">
        Book @1 to lock your package price and pay later
      </p>

      <div className="carousel-wrapper">
        <div className="visa-carousel-controls">
          <button onClick={scrollLeft} className="visa-carousel-button left">
            &lt;
          </button>
          <button onClick={scrollRight} className="visa-carousel-button right">
            &gt;
          </button>
        </div>
        <div className="visa-free-list" ref={carouselRef}>
          {visaFreeItems.length > 0 ? (
            visaFreeItems.map((item) => (
              <Link
                key={item.id}
                to={`/categoryPackages/visaFree/${encodeURIComponent(item.name)}`}
                className="visa-free-card"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="visa-free-image"
                    loading="lazy"
                  />
                )}
                <p className="visa-free-name">{item.name}</p>
              </Link>
            ))
          ) : (
            <p>No Visa-free Destination data found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisaFreeDestinations;
