import React, { useEffect, useState, Suspense, lazy, useMemo, useCallback } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { textdb } from '../firebase';
import DOMPurify from 'dompurify';
import './PackegeDetails.css'; // Import the CSS
import { useCollection } from 'react-firebase-hooks/firestore';
import { CiCalendarDate } from 'react-icons/ci';
import { Helmet } from 'react-helmet';
// Import ALL icons used, including new ones
import {
  FaPlane, FaCcVisa, FaHotel, FaBus, FaUtensils, FaUserTie, FaBinoculars, FaExchangeAlt, FaInfoCircle,
  FaFileContract, FaBeer, FaCoffee, FaAppleAlt, FaBicycle, FaCar, FaCloud, FaCode, FaCogs, FaDatabase,
  FaEnvelope, FaFilm, FaGamepad, FaGift, FaGlobe, FaHeart, FaHome, FaKey, FaLock, FaMagic, FaMusic,
  FaTimes, FaChevronLeft, FaChevronRight,
  // New Icons for better context:
  FaCalendarAlt, FaCalendarCheck, FaMapMarkerAlt, FaTrain, FaShip, FaAnchor, FaShoppingCart, FaTheaterMasks,
  FaCheckCircle, FaTimesCircle, FaCreditCard, FaMoneyBillWave, FaCalendarPlus, FaEdit, FaShieldAlt,
  FaBriefcaseMedical, FaHeartbeat, FaPlusCircle, FaSuitcaseRolling, FaPhoneAlt, FaUserClock, FaMapSigns, FaRoute,
  FaSignOutAlt, FaSignInAlt // Added sign-in/out as examples
} from 'react-icons/fa';
import { SkeletonMain } from './SkeletonMain';

// Lazy load BookingModal (Code as before)
const BookingModal = lazy(() =>
  Promise.resolve({
    default: ({ travelpackageData, bookingForm, handleInputChange, handleBookingSubmit, isSubmitting, bookingMessage, onClose, hasSubmitted }) => (
      <div className="custom-popup-overlay" onClick={onClose}>
        <div className="custom-popup-container" onClick={(e) => e.stopPropagation()}>
          <button className="custom-popup__close" onClick={onClose} aria-label="Close booking form">
            <FaTimes />
          </button>
          <h2>Book {travelpackageData.title}</h2>
          <form onSubmit={handleBookingSubmit} className="custom-popup__form">
            <label>
              Package Title:
              <input type="text" value={travelpackageData.title} readOnly className="custom-popup__input" />
            </label>
            <label>
              Full Name:
              <input type="text" name="fullName" value={bookingForm.fullName} onChange={handleInputChange} required className="custom-popup__input" aria-required="true"/>
            </label>
            <label>
              Mobile Number:
              <input type="tel" name="mobile" value={bookingForm.mobile} onChange={handleInputChange} required className="custom-popup__input" aria-required="true" pattern="[0-9\s+-]*"/>
            </label>
            <label>
              Number of People:
              <input type="number" name="people" value={bookingForm.people} onChange={handleInputChange} required min="1" className="custom-popup__input" aria-required="true"/>
            </label>
            <button type="submit" disabled={isSubmitting || hasSubmitted} className="custom-popup__btn">
              {isSubmitting ? 'Submitting...' : (hasSubmitted ? 'Request Sent' : 'Submit Booking')}
            </button>
          </form>
          {bookingMessage && <p className={`custom-popup__message ${hasSubmitted ? 'success' : (bookingMessage.includes('error') ? 'error' : '')}`}>{bookingMessage}</p>}
        </div>
      </div>
    ),
  })
);

// Image Lightbox Component (Code as before)
const ImageLightbox = ({ images, startIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);

  const showPrev = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  }, [images.length]);

  const showNext = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        showPrev();
      } else if (e.key === 'ArrowRight') {
        showNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, showPrev, showNext]);

  if (!images || images.length === 0) return null;

  return (
    <div className="lightbox-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Image Gallery">
      <div className="lightbox-container" onClick={(e) => e.stopPropagation()}>
        <button className="lightbox-close" onClick={onClose} aria-label="Close gallery">
          <FaTimes />
        </button>
        {images.length > 1 && (
          <button className="lightbox-prev" onClick={showPrev} aria-label="Previous image">
            <FaChevronLeft />
          </button>
        )}
        <img
          src={images[currentIndex]}
          alt={`Package image ${currentIndex + 1} of ${images.length}`}
          className="lightbox-image"
        />
        {images.length > 1 && (
          <button className="lightbox-next" onClick={showNext} aria-label="Next image">
            <FaChevronRight />
          </button>
        )}
         {images.length > 1 && (
            <div className="lightbox-counter" aria-live="polite">
            {currentIndex + 1} / {images.length}
            </div>
         )}
      </div>
    </div>
  );
};


// Utility functions (generateSlug, getPreviousData as before)
const generateSlug = (text = '') => {
    if (typeof text !== 'string') return '';
    return text.toLowerCase().trim().replace(/[^a-z0-9\s-]+/g, '').replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
};

const getPreviousData = (locationState) => {
  const prevUrl = (locationState && locationState.from) || document.referrer;
  if (prevUrl) {
    try {
      const base = window.location.origin;
      const urlObj = new URL(prevUrl, base);
      if (urlObj.origin === base || prevUrl.startsWith('/')) {
        const pathname = urlObj.pathname;
        const segments = pathname.split('/').filter((seg) => seg && seg !== 'travel-package');
        let label = segments.length ? segments[segments.length - 1] : (pathname === '/' ? 'Home' : 'Previous Page');
        label = label.replace(/-/g, ' ').replace(/_/g, ' ');
        label = label.charAt(0).toUpperCase() + label.slice(1);
        if (pathname === '/travel-package') {
            label = 'Travel Packages';
        }
        const link = pathname + urlObj.search + urlObj.hash;
        return { link: link || '/travel-package', label };
      }
    } catch (e) {
      console.error('Error parsing previous URL:', e, 'URL:', prevUrl);
    }
  }
  return { link: '/travel-package', label: 'Travel Packages' };
};

// Icon mapping for Services section (remains simple)
const iconMapping = { FaPlane, FaCcVisa, FaHotel, FaBus, FaUtensils, FaUserTie, FaBinoculars, FaExchangeAlt };

// --- UPDATED Icon Logic ---

/**
 * Gets an icon based on itinerary item title or content keywords.
 * Prioritizes title.
 */
const getItineraryIcon = (title = '', content = '') => {
    const textToSearch = (title || content || '').toLowerCase(); // Prioritize title, fallback to content

    if (!textToSearch) return FaCalendarCheck; // Default if no text

    // Transportation
    if (/\b(fly|flight|plane|airline|airport|arrival|arrive|departure|depart)\b/i.test(textToSearch)) return FaPlane;
    if (/\b(transfer|drive|road|coach|bus|car)\b/i.test(textToSearch)) return FaBus;
    if (/\b(train|railway)\b/i.test(textToSearch)) return FaTrain; // Using FaTrain if available
    if (/\b(cruise|boat|ferry|ship)\b/i.test(textToSearch)) return FaAnchor; // Using FaAnchor

    // Accommodation
    if (/\b(check-in|check in|check-out|check out|hotel|accommodation|lodge|stay)\b/i.test(textToSearch)) return FaHotel;

    // Meals
    if (/\b(breakfast|lunch|dinner|meal|restaurant|dining|food|eat)\b/i.test(textToSearch)) return FaUtensils;

    // Activities
    if (/\b(sightseeing|tour|visit|explore|excursion|city tour|walking tour|activity|see|discover)\b/i.test(textToSearch)) return FaBinoculars;
    if (/\b(show|performance|theatre|concert)\b/i.test(textToSearch)) return FaTheaterMasks;
    if (/\b(shopping|shop|market)\b/i.test(textToSearch)) return FaShoppingCart;
    if (/\b(meeting|briefing|welcome)\b/i.test(textToSearch)) return FaUserTie;

    // Free Time / Optional
    if (/\b(free time|leisure|optional|at leisure|own arrangement)\b/i.test(textToSearch)) return FaCoffee; // Or FaUserClock

    // Location / Routing
    if (/\b(day trip|route|map|journey)\b/i.test(textToSearch)) return FaMapSigns; // Or FaRoute

    // Default for generic day
    return FaCalendarCheck; // Default icon if no specific match
};

/**
 * Gets an icon based on policy/summary section heading keywords.
 */
const getSectionIcon = (heading = '') => {
    const textToSearch = (heading || '').toLowerCase();

    if (!textToSearch) return FaInfoCircle; // Default if no heading

    // Booking & Payment
    if (/\b(booking|reservation|book)\b/i.test(textToSearch)) return FaCalendarPlus;
    if (/\b(payment|price|cost|rate|deposit|finance|fee|charge)\b/i.test(textToSearch)) return FaCreditCard; // Or FaMoneyBillWave

    // Inclusions & Exclusions
    if (/\b(inclusion|include|included|what's included)\b/i.test(textToSearch)) return FaCheckCircle;
    if (/\b(exclusion|exclude|excluded|not include|not included|what's not)\b/i.test(textToSearch)) return FaTimesCircle;

    // Policies & Terms
    if (/\b(cancellation|cancel|refund)\b/i.test(textToSearch)) return FaExchangeAlt;
    if (/\b(amendment|change|modify|alteration)\b/i.test(textToSearch)) return FaEdit;
    if (/\b(terms|conditions|policy|agreement|contract|rules)\b/i.test(textToSearch)) return FaFileContract;
    if (/\b(insurance)\b/i.test(textToSearch)) return FaShieldAlt;
    if (/\b(visa|passport)\b/i.test(textToSearch)) return FaCcVisa;
    if (/\b(luggage|baggage|bag)\b/i.test(textToSearch)) return FaSuitcaseRolling;

    // Logistics
    if (/\b(accommodation|hotel|lodge|stay)\b/i.test(textToSearch)) return FaHotel;
    if (/\b(flight|airline|air|airport)\b/i.test(textToSearch)) return FaPlane;
    if (/\b(transport|transfer|getting around|bus|coach|car)\b/i.test(textToSearch)) return FaBus;
    if (/\b(meal|food|dining|restaurant)\b/i.test(textToSearch)) return FaUtensils;
    if (/\b(itinerary|schedule|plan|day-wise)\b/i.test(textToSearch)) return FaCalendarAlt;
    if (/\b(guide|leader|escort|staff)\b/i.test(textToSearch)) return FaUserTie;

    // Health & Safety
    if (/\b(health|medical|vaccination|doctor|first aid)\b/i.test(textToSearch)) return FaBriefcaseMedical; // Or FaHeartbeat
    if (/\b(safety|security|emergency)\b/i.test(textToSearch)) return FaShieldAlt; // Reuse insurance icon or specific safety icon if available

    // Information & Extras
    if (/\b(important|note|information|general|know before|prepare|tips)\b/i.test(textToSearch)) return FaInfoCircle;
    if (/\b(optional|extra|add-on|supplement)\b/i.test(textToSearch)) return FaPlusCircle;
    if (/\b(contact|support|help|phone)\b/i.test(textToSearch)) return FaPhoneAlt;

    // Fallback (less random now)
    if (/\b(summary|overview)\b/i.test(textToSearch)) return FaFileContract; // Summary is often policy-like

    // Final fallback
    return FaInfoCircle;
};


const parseSections = (htmlContent = '') => { // Code as before
    if (!htmlContent) return [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const sections = [];
    let currentSection = { heading: '', content: '' };

    Array.from(doc.body.childNodes).forEach((node) => {
        if (/^H[1-6]$/.test(node.nodeName)) {
            const headingText = node.textContent?.trim();
            if (headingText && (currentSection.heading || currentSection.content.trim())) {
                 sections.push({ ...currentSection, content: currentSection.content.trim() });
                 currentSection = { heading: headingText, content: '' };
            } else if (headingText) {
                 currentSection = { heading: headingText, content: '' };
            }
        } else {
             const nodeContent = node.outerHTML || node.textContent || '';
             if (nodeContent.trim()) {
                 if (currentSection.content && !/\s$/.test(currentSection.content) && !/^\s/.test(nodeContent)) {
                     currentSection.content += ' ';
                 }
                 currentSection.content += nodeContent;
             }
        }
    });
    if (currentSection.heading || currentSection.content.trim()) {
        sections.push({ ...currentSection, content: currentSection.content.trim() });
    }
    return sections.filter(s => s.heading || s.content);
};

// SectionBlock now uses the improved getSectionIcon
const SectionBlock = React.memo(({ heading, content }) => {
    // Use the improved getSectionIcon, passing the heading
    const IconComponent = getSectionIcon(heading);
    const sanitizedContent = DOMPurify.sanitize(content);

    if (!heading && !sanitizedContent.trim()) {
      return null;
    }

    return (
        <div className="section-box">
        {heading && (
            <div className="section-header">
             {/* Render icon only if component exists */}
            {IconComponent && React.createElement(IconComponent, { className: 'section-icon', 'aria-hidden': true })}
            <h4 className="section-title-details">{heading}</h4>
            </div>
        )}
        {sanitizedContent.trim() && (
           <div
             className={`section-body ${!heading ? 'section-body-no-heading' : ''}`}
             dangerouslySetInnerHTML={{ __html: sanitizedContent }}
           />
         )}
        </div>
    );
});

// Sidebar Skeleton Component (Code as before)
const SidebarSkeleton = () => (
    <div className="pkgDetail-sidebar-list">
    {[...Array(5)].map((_, index) => (
        <div key={index} className="pkgDetail-card skeleton-card">
        <div className="skeleton-image"></div>
        <div className="skeleton-text-container">
            <div className="skeleton-text"></div>
            <div className="skeleton-text small"></div>
        </div>
        </div>
    ))}
    </div>
);

// Main Component
export const PackegeDetails = () => {
  const { travelpackageId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { link: previousLink, label: previousLabel } = useMemo(() => getPreviousData(location.state), [location.state]);

  const [travelpackageData, setTravelpackageData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingForm, setBookingForm] = useState({ fullName: '', mobile: '', people: '1' });
  const [bookingMessage, setBookingMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState('itineraries'); // Default to itineraries

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Sidebar Query (Code as before)
  const sidebarQuery = useMemo(() => {
      return query(
          collection(textdb, 'Travelpackage'),
          orderBy('timestamp', 'desc'),
          limit(11)
      );
  }, []);
  const [sidebarPackagesSnapshot, loadingSidebar, errorSidebar] = useCollection(sidebarQuery);

  // Filter sidebar packages (Code as before)
  const otherPackages = useMemo(() => {
    if (!sidebarPackagesSnapshot || !travelpackageData) return [];
    return sidebarPackagesSnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(pkg => pkg.slug !== travelpackageId)
      .slice(0, 10);
  }, [sidebarPackagesSnapshot, travelpackageData, travelpackageId]);

  // Fetch Main Package Details (Code as before, including setting initial activeTab)
  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchTravelpackageDetails = async () => {
      setLoadingData(true);
      setTravelpackageData(null);
      setNotFound(false);
      setFetchError(null);
      setHasSubmitted(false);
      setBookingMessage('');

      try {
        const decodedSlug = decodeURIComponent(travelpackageId).trim();
        if (!decodedSlug) {
            throw new Error("Package ID (slug) is missing.");
        }
        console.log(`Fetching package with slug: "${decodedSlug}"`);
        const q = query( collection(textdb, 'Travelpackage'), where('slug', '==', decodedSlug), limit(1) );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          console.warn(`Document with slug "${decodedSlug}" not found.`);
          setNotFound(true);
        } else {
          const docData = querySnapshot.docs[0].data();
          // Pre-select the first available tab based on content existence
          const policies = docData.policies ? parseSections(docData.policies) : [];
          const summaries = docData.summaries ? parseSections(docData.summaries) : [];
          let initialTab = '';
          if (docData.itineraries?.length > 0) {
              initialTab = 'itineraries';
          } else if (policies.length > 0) {
              initialTab = 'policies';
          } else if (summaries.length > 0) {
              initialTab = 'summaries';
          }
          setActiveTab(initialTab); // Set the determined initial tab

          setTravelpackageData({ id: querySnapshot.docs[0].id, ...docData });
        }
      } catch (error) {
        console.error('Error fetching document:', error);
        setFetchError(error.message || 'Failed to fetch package details.');
      } finally {
        setLoadingData(false);
      }
    };
    fetchTravelpackageDetails();
  }, [travelpackageId]);

  // Memoize parsed sections (Code as before)
  const parsedPolicies = useMemo(
    () => (travelpackageData?.policies ? parseSections(travelpackageData.policies) : []),
    [travelpackageData?.policies]
  );
  const parsedSummaries = useMemo(
    () => (travelpackageData?.summaries ? parseSections(travelpackageData.summaries) : []),
    [travelpackageData?.summaries]
  );

  // Event Handlers (handleInputChange, handleBookingSubmit, openLightbox, closeLightbox - Code as before)
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setBookingForm((prevForm) => ({ ...prevForm, [name]: value }));
  }, []);

  const handleBookingSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (hasSubmitted) {
      setBookingMessage('You have already submitted a booking request for this package.');
      return;
    }
    if (!travelpackageData) {
        setBookingMessage('Error: Package data not loaded.');
        return;
    }
    setIsSubmitting(true);
    setBookingMessage('');
    try {
      await addDoc(collection(textdb, 'Bookings'), {
        packageTitle: travelpackageData.title || 'N/A',
        packageId: travelpackageData.id || 'N/A',
        packageSlug: travelpackageId,
        fullName: bookingForm.fullName.trim(),
        mobile: bookingForm.mobile.trim(),
        people: parseInt(bookingForm.people, 10) || 1,
        submittedAt: new Date(), // Use serverTimestamp() from 'firebase/firestore' for server time
        status: 'New',
      });
      setBookingMessage('Booking request sent! We will get back to you shortly.');
      setHasSubmitted(true);
      setTimeout(() => {
          setIsBookingModalOpen(false);
      }, 2500);
    } catch (err) {
      console.error('Booking submission error:', err);
      setBookingMessage('An error occurred during submission. Please try again.');
      setHasSubmitted(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [bookingForm, travelpackageData, travelpackageId, hasSubmitted]);

  const openLightbox = useCallback((index) => {
    setCurrentImageIndex(index);
    setIsLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

   // --- Render Logic ---
  if (loadingData) {
    return <SkeletonMain />;
  }
  if (fetchError) {
      return <div className="pkgDetail-error">Error loading package: {fetchError}</div>;
  }
  if (notFound) {
    return <div className="pkgDetail-notfound">Sorry, the requested package could not be found.</div>;
  }
  if (!travelpackageData) {
      return <div className="pkgDetail-error">Package data is unavailable.</div>;
  }

  // Determine images (Code as before)
  const allImages = travelpackageData.images && Array.isArray(travelpackageData.images) ? travelpackageData.images : [];
  const gridImages = allImages.slice(0, 5);
  const singleImageUrl = (!allImages.length && travelpackageData.imageUrl)
                            ? travelpackageData.imageUrl
                            : (!allImages.length && !travelpackageData.imageUrl && travelpackageData.iconImageUrl)
                            ? travelpackageData.iconImageUrl
                            : null;

  // Determine if tabs have content (Code as before)
  const hasItineraries = travelpackageData.itineraries?.length > 0;
  const hasPolicies = parsedPolicies.length > 0;
  const hasSummaries = parsedSummaries.length > 0;
  const showTabs = hasItineraries || hasPolicies || hasSummaries;

  // --- JSX Structure ---
  return (
    <div className="pkgDetail-container">
      <Helmet>
        <meta charSet="utf-8" />
        <title>{`${travelpackageData.title || 'Package Details'} | Your Travel Site`}</title>
        <meta
           name="description"
           content={DOMPurify.sanitize(travelpackageData.p1 || `Explore details about the ${travelpackageData.title} travel package.`, { USE_PROFILES: { html: false } }).substring(0, 160)}
        />
      </Helmet>

      {/* Hero and Breadcrumbs (Code as before) */}
      <div className="pkgDetail-hero">
        <nav aria-label="breadcrumb" className="pkgDetail-breadcrumb">
          <Link to="/" className="pkgDetail-breadcrumb-link">Home</Link>
          <span className="pkgDetail-breadcrumb-separator" aria-hidden="true"> / </span>
          <Link to={previousLink} className="pkgDetail-breadcrumb-link">{previousLabel}</Link>
          <span className="pkgDetail-breadcrumb-separator" aria-hidden="true"> / </span>
          <span className="pkgDetail-breadcrumb-active" aria-current="page">{travelpackageData.title}</span>
        </nav>
        <div className="pkgDetail-title-hero">
          <h1 className="pkgDetail-title">{travelpackageData.title}</h1>
          <div className="pkgDetail-book-btn">
            <button onClick={() => setIsBookingModalOpen(true)} className="book-now-button">
              Book Now
            </button>
          </div>
        </div>
      </div>

      {/* Booking Modal (Code as before) */}
      {isBookingModalOpen && (
        <Suspense fallback={<div className="modal-skeleton">Loading Form...</div>}>
          <BookingModal
            travelpackageData={travelpackageData}
            bookingForm={bookingForm}
            handleInputChange={handleInputChange}
            handleBookingSubmit={handleBookingSubmit}
            isSubmitting={isSubmitting}
            bookingMessage={bookingMessage}
            onClose={() => setIsBookingModalOpen(false)}
            hasSubmitted={hasSubmitted}
          />
        </Suspense>
      )}

       {/* Lightbox Modal (Code as before) */}
       {isLightboxOpen && allImages.length > 0 && (
          <ImageLightbox
            images={allImages}
            startIndex={currentImageIndex}
            onClose={closeLightbox}
          />
       )}

      {/* Main Content Area */}
      <div className="pkgDetail-content">
        {/* Main Column */}
        <div className="pkgDetail-main">

          {/* Image Gallery (Code as before) */}
          <div className="pkgDetail-image-gallery">
            {gridImages.length > 0 ? (
              <div className={`bento-grid bento-grid-${Math.min(gridImages.length, 5)}`}>
                {gridImages.map((imgUrl, index) => (
                  <div
                    key={imgUrl || index}
                    className={`bento-item bento-item-${index + 1}`}
                    onClick={() => openLightbox(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openLightbox(index)}
                    aria-label={`View image ${index + 1} fullscreen`}
                  >
                    <img
                      loading="lazy"
                      src={imgUrl}
                      alt={`${travelpackageData.title} - Image ${index + 1}`}
                      className="bento-image"
                       onError={(e) => { e.target.style.display = 'none'; e.currentTarget.parentElement.classList.add('image-error'); }}
                    />
                     {index === 4 && allImages.length > 5 && (
                      <div className="bento-item-more" aria-hidden="true">
                        +{allImages.length - 5} More Photos
                      </div>
                    )}
                     <div className="bento-item-error-placeholder" aria-hidden="true">Image not available</div>
                  </div>
                ))}
              </div>
            ) : singleImageUrl ? (
              <div className="single-image-container">
                  <img
                      loading="lazy"
                      src={singleImageUrl}
                      alt={travelpackageData.title}
                      className="pkgDetail-image-single"
                      onError={(e) => { e.target.style.display = 'none'; e.currentTarget.parentElement.classList.add('image-error'); }}
                  />
                  <div className="bento-item-error-placeholder" aria-hidden="true">Image not available</div>
              </div>
            ) : (
              <div className="no-image-placeholder">No Images Available For This Package</div>
            )}
          </div>


          {/* Package Details Text */}
          <div className="pkgDetail-text">
            {/* Description (Code as before) */}
            {travelpackageData.p1 && (
                 <div className="pkgDetail-description" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(travelpackageData.p1) }}></div>
            )}

            {/* Included Services (Code as before) */}
            {travelpackageData.services && travelpackageData.services.length > 0 && (
              <div className="pkgDetail-additional-services">
                <h3>Package Includes</h3>
                <ul className="pkgDetail-additional-services-list">
                  {travelpackageData.services.map((service, idx) => {
                    // Use the simpler iconMapping here
                    const IconComponent = iconMapping[service.icon] || FaInfoCircle;
                    return (
                      <li key={idx} className="pkgDetail-additional-service-item" title={service.name}>
                        <IconComponent className="pkgDetail-additional-service-icon" aria-hidden="true" />
                        <span className="pkgDetail-additional-service-name">{service.name}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Tabs Section */}
            {showTabs && (
              <div className="tabs-container">
                {/* Tab Headers (Code as before) */}
                <div className="tabs-header" role="tablist" aria-label="Package Details Sections">
                  {hasItineraries && (
                     <button id="tab-itineraries" className={`tab-item ${activeTab === 'itineraries' ? 'active' : ''}`} onClick={() => setActiveTab('itineraries')} role="tab" aria-selected={activeTab === 'itineraries'} aria-controls="panel-itineraries" tabIndex={activeTab === 'itineraries' ? 0 : -1} > Itinerary </button>
                  )}
                  {hasPolicies && (
                      <button id="tab-policies" className={`tab-item ${activeTab === 'policies' ? 'active' : ''}`} onClick={() => setActiveTab('policies')} role="tab" aria-selected={activeTab === 'policies'} aria-controls="panel-policies" tabIndex={activeTab === 'policies' ? 0 : -1} > Policies </button>
                  )}
                  {hasSummaries && (
                    <button id="tab-summaries" className={`tab-item ${activeTab === 'summaries' ? 'active' : ''}`} onClick={() => setActiveTab('summaries')} role="tab" aria-selected={activeTab === 'summaries'} aria-controls="panel-summaries" tabIndex={activeTab === 'summaries' ? 0 : -1} > Summary </button>
                   )}
                </div>
                {/* Tab Content Panels */}
                <div className="tabs-content">
                  {/* Itinerary Panel - Updated to use new getItineraryIcon */}
                  {hasItineraries && (
                    <div id="panel-itineraries" className={`tab-panel ${activeTab === 'itineraries' ? 'active' : ''}`} role="tabpanel" tabIndex={0} aria-labelledby="tab-itineraries" hidden={activeTab !== 'itineraries'} >
                         <div className="itinerary-list">
                            {travelpackageData.itineraries.map((item, index) => {
                                if (typeof item === 'object' && item !== null && item.day && item.content) {
                                    const title = item.title || ''; // Get title
                                    const content = item.content || ''; // Get content
                                    // *** Use updated icon function ***
                                    const HeadingIcon = getItineraryIcon(title, content);
                                    const sanitizedContent = DOMPurify.sanitize(content);
                                    const dayLabel = String(item.day).toLowerCase().startsWith('day') ? item.day : `Day ${item.day}`;

                                    return (
                                    <div key={index} className="itinerary-box">
                                        <div className="itinerary-header">
                                            <div className="itinerary-day-box" aria-hidden="true">{dayLabel}</div>
                                            <div className="itinerary-heading">
                                                {HeadingIcon && <HeadingIcon className="itinerary-icon" aria-hidden="true" />}
                                                {title && <span className="itinerary-title">{title}</span>}
                                                {item.time && <span className="itinerary-time">({item.time})</span>}
                                            </div>
                                        </div>
                                        {sanitizedContent.trim() && (
                                            <div className="itinerary-content" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
                                        )}
                                    </div>
                                    );
                                }
                                // Fallback for simple string items
                                const sanitizedStringItem = DOMPurify.sanitize(String(item));
                                if (sanitizedStringItem.trim()) {
                                    return (
                                        <div key={index} className="itinerary-box plain-text-itinerary">
                                        <div dangerouslySetInnerHTML={{ __html: sanitizedStringItem }} />
                                        </div>
                                    );
                                }
                                return null;
                            })}
                         </div>
                     </div>
                  )}
                  {/* Policies Panel - Uses SectionBlock which calls updated getSectionIcon */}
                  {hasPolicies && (
                      <div id="panel-policies" className={`tab-panel ${activeTab === 'policies' ? 'active' : ''}`} role="tabpanel" tabIndex={0} aria-labelledby="tab-policies" hidden={activeTab !== 'policies'} >
                          <div className="section-list">
                            {parsedPolicies.map((section, idx) => (
                                <SectionBlock key={`policy-${idx}`} heading={section.heading} content={section.content} />
                            ))}
                          </div>
                      </div>
                  )}
                  {/* Summaries Panel - Uses SectionBlock which calls updated getSectionIcon */}
                  {hasSummaries && (
                    <div id="panel-summaries" className={`tab-panel ${activeTab === 'summaries' ? 'active' : ''}`} role="tabpanel" tabIndex={0} aria-labelledby="tab-summaries" hidden={activeTab !== 'summaries'} >
                        <div className="section-list">
                            {parsedSummaries.map((section, idx) => (
                                <SectionBlock key={`summary-${idx}`} heading={section.heading} content={section.content} />
                            ))}
                        </div>
                    </div>
                  )}
                </div> {/* End tabs-content */}
              </div> // End tabs-container
            )}
          </div> {/* End pkgDetail-text */}
        </div> {/* End pkgDetail-main */}

        {/* Sidebar (Code as before) */}
        <aside className="pkgDetail-sidebar">
          <h2 className="pkgDetail-sidebar-title">Other Packages</h2>
          <div className="pkgDetail-sidebar-list">
            {loadingSidebar && <SidebarSkeleton />}
            {!loadingSidebar && errorSidebar && <p className="sidebar-error">Could not load other packages.</p>}
            {!loadingSidebar && !errorSidebar && otherPackages.length === 0 && <p>No other packages found.</p>}
            {!loadingSidebar && !errorSidebar &&
              otherPackages.map((data) => {
                const title = data.title || '';
                const slug = data.slug || generateSlug(title);
                 if (!slug || !title) return null;
                return (
                  <Link key={data.id} to={`/travel-package/${slug}`} className="pkgDetail-sidebar-link">
                    <div className="pkgDetail-card">
                      <img
                        className="pkgDetail-card-image"
                        src={data.iconImageUrl || '/placeholder-image.png'}
                        alt=""
                        loading="lazy"
                        onError={(e) => { e.target.onerror = null; e.target.src='/placeholder-image.png'; }}
                      />
                      <div className="pkgDetail-card-data">
                        <h3 className="pkgDetail-card-title">{title}</h3>
                        {data.timestamp?.toDate && (
                            <p className="pkgDetail-card-time">
                            <span className="pkgDetail-card-icon" aria-hidden="true"> <CiCalendarDate /> </span>
                            <time dateTime={data.timestamp.toDate().toISOString()}>
                                {data.timestamp.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </time>
                            </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>
        </aside>
      </div> {/* End pkgDetail-content */}
    </div> // End pkgDetail-container
  );
};