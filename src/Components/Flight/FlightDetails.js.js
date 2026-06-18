import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { textdb, auth } from '../firebase';
import DOMPurify from 'dompurify';
import './FlightDetails.css'; // This CSS file is provided below
import { CiCalendarDate } from 'react-icons/ci';
import { FaGreaterThan } from 'react-icons/fa';
import { Helmet } from 'react-helmet';
import Load from '../Load/Load';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const FlightSidebar = ({ currentFlightSlug }) => {
  const [flightsData, setFlightsData] = useState([]);
  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const q = query(collection(textdb, 'Flights'));
        const snapshot = await getDocs(q);
        const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setFlightsData(docs);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFlights();
  }, []);

  if (!flightsData.length) return <p>Loading...</p>;
  return (
    <div className="fltDetail-sidebar-list">
      {flightsData
        .filter(doc => doc.slug !== currentFlightSlug)
        .map(doc => {
          const slug = doc.slug ? doc.slug : generateSlug(doc.title);
          return (
            <Link key={doc.id} to={`/flight/${slug}`} className="fltDetail-sidebar-link">
              <div className="fltDetail-card">
                {doc.iconUrl && (
                  <img className="fltDetail-card-image" src={doc.iconUrl} alt={doc.title} />
                )}
                <div className="fltDetail-card-data">
                  <h3 className="fltDetail-card-title">{doc.title}</h3>
                  <p className="fltDetail-card-time">
                    <CiCalendarDate className="fltDetail-card-icon" />
                    {doc.timestamp &&
                      new Date(doc.timestamp.toDate()).toLocaleString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
    </div>
  );
};

export const FlightDetails = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  const [flightData, setFlightData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  // Modal states for quote and success
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Quote form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Local state for submission status
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Fetch flight details based on slug in URL and include document id
  useEffect(() => {
    const fetchFlightDetails = async () => {
      try {
        const decodedSlug = decodeURIComponent(flightId).trim();
        const q = query(
          collection(textdb, 'Flights'),
          where('slug', '==', decodedSlug)
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          setNotFound(true);
        } else {
          const docSnap = snapshot.docs[0];
          setFlightData({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error('Error fetching flight:', error);
      }
    };
    fetchFlightDetails();
  }, [flightId]);

  // Check if the user has already submitted a quote for this flight
  useEffect(() => {
    const checkSubmission = async () => {
      if (flightData && currentUser) {
        try {
          const q = query(
            collection(textdb, 'Quotes'),
            where('flightId', '==', flightData.id),
            where('userId', '==', currentUser.uid)
          );
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            setHasSubmitted(true);
          }
        } catch (error) {
          console.error("Error checking submission:", error);
        }
      }
    };
    checkSubmission();
  }, [flightData, currentUser]);

  if (notFound) {
    return <div className="fltDetail-notfound">Flight not found</div>;
  }

  if (!flightData) {
    return <Load />;
  }

  // Carousel settings
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  // Open the quote modal if not already submitted
  const handleGetQuote = () => {
    if (hasSubmitted) return;
    setShowQuoteModal(true);
  };

  // Handle quote form submission
  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(textdb, 'Quotes'), {
        flightTitle: flightData.title,
        flightId: flightData.id,
        fullName,
        mobile,
        email,
        timestamp: serverTimestamp(),
        userId: currentUser ? currentUser.uid : null,
      });
      setShowQuoteModal(false);
      setShowSuccessModal(true);
      setHasSubmitted(true);
      setFullName('');
      setMobile('');
      setEmail('');
    } catch (error) {
      console.error('Error submitting quote:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fltDetail-container">
      <Helmet>
        <meta charSet="utf-8" />
        <title>{flightData.title}</title>
        <meta name="description" content={flightData.description} />
      </Helmet>
      <div className="fltDetail-hero">
        <div className="fltDetail-breadcrumb">
          <Link to="/" className="fltDetail-breadcrumb-link">
            <li className="fltDetail-breadcrumb-item">Home</li>
          </Link>
          <span className="fltDetail-breadcrumb-separator">
            <FaGreaterThan />
          </span>
          <Link to="/flights" className="fltDetail-breadcrumb-link">
            <li className="fltDetail-breadcrumb-item">Flights</li>
          </Link>
          <span className="fltDetail-breadcrumb-separator">
            <FaGreaterThan />
          </span>
          <li className="fltDetail-breadcrumb-active">{flightData.title}</li>
        </div>
        <div className="fltDetail-title-hero">
          <h1 className="fltDetail-title">{flightData.title}</h1>
        </div>
        <button
              className="fltDetail-quote-button"
              onClick={handleGetQuote}
              disabled={hasSubmitted}
            >
              {hasSubmitted ? "Quote Already Submitted" : "Get Quote"}
            </button>
      </div>

      <div className="fltDetail-content">
        <div className="fltDetail-main">
         
          <div className="fltDetail-description">
          
            {flightData.imagesUrls && flightData.imagesUrls.length > 0 && (
              <div className="fltDetail-gallery">
                <Slider {...settings}>
                  {flightData.imagesUrls.map((url, idx) => (
                    <div key={idx}>
                      <img
                        src={url}
                        alt={`Flight ${idx + 1}`}
                        className="fltDetail-image"
                      />
                    </div>
                  ))}
                </Slider>
              </div>
            )}
              <h2 className="fltDetail-subtitle">{flightData.title}</h2>
              <p className="fltDetail-text">{flightData.description}</p>
            <div
              className="fltDetail-content-html"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(flightData.content),
              }}
            ></div>
          
          </div>
        </div>

        <div className="fltDetail-sidebar">
          <h2 className="fltDetail-sidebar-title">Other Flights</h2>
          <FlightSidebar currentFlightSlug={flightData.slug} />
        </div>
      </div>

      {/* Quote Modal */}
      {showQuoteModal && (
        <div
          className="fltPopup-overlay"
          onClick={() => setShowQuoteModal(false)}
        >
          <div
            className="fltPopup-container"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="fltPopup__close"
              onClick={() => setShowQuoteModal(false)}
            >
              &times;
            </button>
            <h2>Get Quote for {flightData.title}</h2>
            <form onSubmit={handleQuoteSubmit} className="fltPopup__form">
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="fltPopup__input"
              />
              <input
                type="tel"
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
                className="fltPopup__input"
              />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="fltPopup__input"
              />
              <div className="fltPopup__buttons">
                <button type="submit" disabled={isSubmitting} className="fltPopup__btn">
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
                
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div
          className="fltPopup-overlay"
          onClick={() => setShowSuccessModal(false)}
        >
          <div
            className="fltPopup-container"
            onClick={(e) => e.stopPropagation()}
          >
            <p>We will connect you shortly</p>
            <button onClick={() => setShowSuccessModal(false)} className="fltPopup__btn">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlightDetails;
