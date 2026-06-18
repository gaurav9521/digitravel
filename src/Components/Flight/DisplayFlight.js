import React, { useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb } from '../firebase';
import { collection } from 'firebase/firestore';
import './DisplayFlight.css';
import { Link } from 'react-router-dom';
import { CiCalendarDate } from 'react-icons/ci';
import { Helmet } from 'react-helmet';
import Load from '../Load/Load';

// Helper to generate a slug from text
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Truncate text to a given number of words
const truncateText = (text, maxWords) => {
  const words = text.split(' ');
  return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '...' : text;
};

export const DisplayFlight = () => {
  // Listen to the 'Flights' collection
  const [flights, loading, error] = useCollection(collection(textdb, 'Flights'));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flight-main-container">
      <Helmet>
        <title>Flights</title>
        <meta name="description" content="Explore our flights" />
      </Helmet>
      <div className="flight-heading">
        <h1 className="flight-title">Flights</h1>
        <p className="flight-subtitle">
          Explore Our <span className="flight-highlight">Flights</span>
        </p>
      </div>
      {loading && <Load />}
      {error && <p>Error fetching flights</p>}
      {flights && (
        <div className="flight-list">
          {flights.docs.map((doc) => {
            const data = doc.data();
            // Use stored slug or generate one on the fly.
            const slug = data.slug ? data.slug : generateSlug(data.title);
            // Use the icon image as thumbnail; fallback to the first flight image if available.
            const thumbnail =
              data.iconUrl || (data.imagesUrls && data.imagesUrls.length > 0 && data.imagesUrls[0]) || '';
            return (
              <Link
                key={doc.id}
                to={`/flight/${slug}`}
                className="flight-link"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="flight-card">
                  {thumbnail && (
                    <img
                      loading="lazy"
                      className="flight-card-image"
                      src={thumbnail}
                      alt={data.title}
                    />
                  )}
                  <div className="flight-card-content">
                    <h3 className="flight-card-title">{data.title}</h3>
                    <p className="flight-card-time">
                      <CiCalendarDate className="flight-card-icon" />
                      {data.timestamp &&
                        new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                    </p>
                    <p className="flight-card-description">{truncateText(data.description, 9)}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DisplayFlight;
