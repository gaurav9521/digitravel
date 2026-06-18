import React, { useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection } from 'firebase/firestore';
import { textdb } from '../../firebase';
import TourCard from './TourCard';
import './IndiaTourList.css';

const SkeletonLoader = () => {
  return (
    <div className="indiaTourList__container skeleton-container">
      <div className="indiaTourList__carouselWrapper">
        <div className="indiaTourList__list">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="indiaTourList__card skeleton-card">
              <div className="skeleton-image"></div>
              <div className="skeleton-name"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const IndiaTourList = () => {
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

  if (loading) return <SkeletonLoader />;
  if (error) return <p>Error loading data: {error.message}</p>;

  const indiaTourItems = snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((item) => item.type === 'indiaTour');

  return (
    <div className="indiaTourList__container">
      <h2 className="indiaTourList__heading">India Tour</h2>
      <p className="indiaTourList__subheading">
        Book now to claim your rate—zero pressure!
      </p>
      <div className="indiaTourList__carouselWrapper">
        <div className="indiaTourList__controls">
          <button
            onClick={scrollLeft}
            className="indiaTourList__button indiaTourList__button--left"
          >
            &lt;
          </button>
          <button
            onClick={scrollRight}
            className="indiaTourList__button indiaTourList__button--right"
          >
            &gt;
          </button>
        </div>
        <div className="indiaTourList__list" ref={carouselRef}>
          {indiaTourItems.map((item) => (
            <TourCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default IndiaTourList;