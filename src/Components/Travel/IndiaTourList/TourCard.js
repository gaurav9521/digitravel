import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const TourCard = ({ item }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Link
      to={`/categoryPackages/indiaTour/${encodeURIComponent(item.name)}`}
      className="indiaTourList__card"
    >
      <div className="image-container">
        {!imageLoaded && <div className="skeleton-image"></div>}
        <img
          src={item.imageUrl}
          alt={item.name}
          className="indiaTourList__image"
          onLoad={() => setImageLoaded(true)}
          style={{ display: imageLoaded ? 'block' : 'none' }}
        />
      </div>
      <p className="indiaTourList__name">{item.name}</p>
    </Link>
  );
};

export default TourCard;