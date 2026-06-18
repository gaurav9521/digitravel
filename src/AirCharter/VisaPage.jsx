import React, { useState } from 'react'; // Import useState
import {
    FaPlane, FaUsers, FaHotel, FaPassport, FaUmbrellaBeach, FaHeartbeat,
    FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaPray, FaPlaneDeparture,
    FaMountain, FaCalendarCheck, FaPhoneVolume, FaEnvelopeOpenText, FaRoute,
    FaCheckDouble, FaStar, FaPaperPlane, FaMapMarkerAlt
} from 'react-icons/fa'; // Ensure all needed icons are imported
import { motion } from 'framer-motion';
import styles from './VisaPage.module.css'; // Import the CSS module

// Import Firebase Firestore functions and the db instance
// Make sure './firebaseConfig' path is correct relative to this file
import { textdb } from '../firebase';
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const VisaPage = () => {
    // --- State for Form Inputs ---
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Loading state
    const [formMessage, setFormMessage] = useState(''); // Success/Error message
    const [isError, setIsError] = useState(false); // Track if message is error

    // --- Form Submission Handler ---
    const handleFormSubmit = async (event) => {
        event.preventDefault(); // Prevent default page reload
        setIsLoading(true); // Start loading indicator
        setFormMessage(''); // Clear previous messages
        setIsError(false);

        // Basic validation (optional but recommended)
        if (!fullName || !email || !mobileNumber) {
            setFormMessage('Please fill out all fields.');
            setIsError(true);
            setIsLoading(false);
            return;
        }
        // Very basic email format check
        if (!/\S+@\S+\.\S+/.test(email)) {
             setFormMessage('Please enter a valid email address.');
             setIsError(true);
             setIsLoading(false);
             return;
        }


        try {
            // Data object to send to Firestore
            const dataToSubmit = {
                fullName: fullName,
                email: email,
                mobileNumber: mobileNumber,
                source: 'VisaPageForm', // Add source identifier
                submittedAt: serverTimestamp() // Add a server timestamp
            };

            // Add a new document with a generated ID to the 'visaCallbackRequests' collection
            const docRef = await addDoc(collection(textdb, "visaCallbackRequests"), dataToSubmit);

            console.log("Document written with ID: ", docRef.id);
            setFormMessage('Request submitted successfully! We will contact you soon.');
            setIsError(false);

            // Clear the form after successful submission
            setFullName('');
            setEmail('');
            setMobileNumber('');

        } catch (error) {
            console.error("Error adding document: ", error);
            setFormMessage('Failed to submit request. Please try again later.');
            setIsError(true);
        } finally {
            setIsLoading(false); // Stop loading indicator regardless of outcome
        }
    };


    // --- Component Data ---
    const navItems = [
        { text: 'Tour Packages', icon: <FaUmbrellaBeach /> },
        { text: 'Group Tours', icon: <FaUsers /> },
        { text: 'Flights', icon: <FaPlane /> },
        { text: 'Hotels', icon: <FaHotel /> },
        { text: 'Visa', icon: <FaPassport /> },
        { text: 'Travel Insurance', icon: <FaHeartbeat /> },
    ];

    const services = [
        {
            title: "Private Air Charter Services",
            points: [
                "Custom flight plans for individuals, families, and groups",
                "Aircraft options ranging from helicopters to executive jets",
                "Quick turnaround, easy booking, and total flexibility",
            ],
        },
        {
            title: "Pilgrimage Helicopter Charters",
            points: [
                "Specializing in Chardham, Do Dham, Vaishno Devi, Shirdi, Amarnath",
                "Skip the road delays and reach holy destinations faster",
            ],
        },
        {
            title: "Leisure & Holiday Charters",
            points: [
                "Air tours to Goa, Udaipur, Andaman Islands, Coorg, and Ranthambore",
                "Scenic aerial views and time-efficient travel",
            ],
        },
        {
            title: "Family Charters",
            points: [
                "Safe, private, and luxurious travel with your loved ones",
                "Senior-friendly and child-comfort options available",
            ],
        },
        {
            title: "Corporate & Sports Charters",
            points: [
                "On-time travel for business executives, VIP guests, and sports teams",
                "Air Concierge included for transfers & meet-and-greets",
            ],
        },
        {
            title: "Air Ambulance Services",
            points: [
                "24/7 emergency response with medically equipped aircraft",
                "Trained staff onboard and ground coordination included",
            ],
        },
    ];

    const fleetItems = [
        { title: "Helicopters", description: "Ideal for regional travel and pilgrimage" },
        { title: "Turboprops", description: "Economical for mid-range distances" },
        { title: "Small & Medium Jets", description: "Perfect for quick business or leisure travel" },
        { title: "Large Jets & Executive Airliners", description: "VIP travel and group charters" },
        { title: "Ambulance Aircraft", description: "Fully equipped with life-saving tech" },
    ];

    const footerLinks = ['Flights', 'Hotels', 'Tour Packages', 'Travel Insurance', 'Group Tours', 'Visa', 'About Us'];


    // --- Component JSX Return ---
    return (
        <div className={styles.visaPageContainer}>
           

            
            <section className={styles.heroSection}>
                <motion.h1 initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className={styles.heroTitle}>
                    Welcome Aboard the Sky of Possibilities
                </motion.h1>
                <p className={styles.heroText}>
                    "Cunnected Air Charters – Where Every Journey Feels First Class."
                </p>
                <strong className={styles.heroSubText}>
                    “From the Temples of Kedarnath to the Peaks of Everest – One Charter, Endless Wonders.”
                </strong>
            </section>

            {/* --- Content & Form Section --- */}
            <section className={styles.contentFormSection}>
                <div className={styles.contentText}>
                    <p className={styles.contentTextP}>
                        At Cunnected Air Charters, we offer more than just flights — we provide exclusive, personalized, and affordable air travel experiences designed to meet the unique needs of every traveler. Whether you're planning a spiritual pilgrimage, a high-powered business trip, a family vacation, or require emergency air ambulance support, our charter solutions bring luxury and reliability together.<br></br>
                    </p>
                </div>

                {/* --- Updated Form --- */}
                <form className={styles.visaForm} onSubmit={handleFormSubmit}>
                    <h3 className={styles.formTitle}>Get Your Air Charter Assistance</h3>
                    <input
                        type="text"
                        placeholder="Full Name"
                        className={styles.formInput}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        aria-label="Full Name"
                    />
                    <input
                        type="email"
                        placeholder="Email Address"
                        className={styles.formInput}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        aria-label="Email Address"
                    />
                    <input
                        type="tel" // Use type="tel" for better mobile UX
                        placeholder="Mobile Number (with country code)"
                        className={styles.formInput}
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        required
                        aria-label="Mobile Number"
                    />
                    {/* Display Success/Error Message */}
                    {formMessage && (
                        <p role="alert" className={`${styles.formMessage} ${isError ? styles.errorMessage : styles.successMessage}`}>
                            {formMessage}
                        </p>
                    )}
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading} // Disable button when loading
                    >
                        {isLoading ? 'Submitting...' : 'Request Callback'}
                    </button>
                </form>
            </section>

            {/* --- Services Section --- */}
            <section className={styles.servicesSection}>
                <h2 className={styles.sectionTitle}>Our Premier Services</h2>
                <p className={styles.sectionDescription}>
                    We offer both on-demand charters and pre-designed itineraries, ensuring flexibility and peace of mind. With our pan-India and Nepal network, you can reach even the most remote locations with speed, safety, and style.
                </p>
                <div className={styles.servicesGrid}>
                    {services.map((service, idx) => (
                        <div key={idx} className={styles.serviceCard}>
                            <h3 className={styles.cardTitle}>{service.title}</h3>
                            <ul className={styles.cardList}>
                                {service.points.map((point, pIdx) => (
                                    <li key={pIdx}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            {/* --- Fleet Section --- */}
            <section className={styles.fleetSection}>
                <div className={styles.container}>
                    <h2 className={styles.fleetTitle}>
                        Our Modern Fleet
                    </h2>
                    <div className={styles.fleetGrid}>
                        {fleetItems.map((item, idx) => (
                            <div key={idx} className={styles.fleetCard}>
                                <h3 className={styles.fleetCardTitle}>
                                    {item.title}
                                </h3>
                                <p className={styles.fleetCardDescription}>{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- Professional Itineraries Section --- */}
            <section className={styles.itinerariesSection}>
                <div className={styles.container}>
                    <div className={styles.itinerariesHeader}>
                        <FaPaperPlane className={styles.itinerariesHeaderIcon} />
                        <h2 className={styles.itinerariesMainTitle}>Exclusive Charter Itineraries</h2>
                        <p className={styles.itinerariesSubtitle}>Discover meticulously planned journeys across India & Nepal, crafted for your unique travel style.</p>
                    </div>

                    <div className={styles.itinerariesCategoryGrid}>
                        {/* Spiritual Journeys Div */}
                        <div className={styles.itineraryCategoryCard}>
                            <div className={styles.categoryIconWrapper} style={{ '--icon-bg-color': 'var(--red-bg-light)' }}>
                                <FaPray className={styles.categoryIcon} style={{ color: 'var(--primary-color)' }} />
                            </div>
                            <h3 className={styles.categoryTitle}>Spiritual Journeys</h3>
                            <p className={styles.categoryDescription}>Helicopter Pilgrimage Tours</p>
                            <ul className={styles.categoryList}>
                                <li>Chardham Yatra (Ex-Dehradun)</li>
                                <li>Do Dham Yatra (Ex-Phata/Dehradun)</li>
                                <li>Vaishno Devi Helicopter Tour (Ex-Katra)</li>
                                <li>Shirdi Darshan (Ex-Mumbai/Pune)</li>
                            </ul>
                        </div>

                        {/* Luxury & Adventure Div */}
                        <div className={styles.itineraryCategoryCard}>
                            <div className={styles.categoryIconWrapper} style={{ '--icon-bg-color': 'var(--indigo-bg-light)' }}>
                                <FaStar className={styles.categoryIcon} style={{ color: 'var(--secondary-color)' }} />
                            </div>
                            <h3 className={styles.categoryTitle}>Luxury & Adventure</h3>
                            <p className={styles.categoryDescription}>Exclusive Getaways & Charters</p>
                            <ul className={styles.categoryList}>
                                <li>Mumbai to Goa (Jet/Turboprop)</li>
                                <li>Delhi to Udaipur/Jaipur (Small Jet)</li>
                                <li>Bangalore to Coorg (Helicopter)</li>
                                <li>Andaman/Lakshadweep (Custom)</li>
                            </ul>
                        </div>

                        {/* Himalayan Charters Div */}
                        <div className={`${styles.itineraryCategoryCard} ${styles.himalayanCategoryCard}`}>
                            <div className={styles.categoryIconWrapper} style={{ '--icon-bg-color': 'var(--teal-bg-light)' }}>
                                <FaMountain className={styles.categoryIcon} style={{ color: 'var(--teal-color)' }} />
                            </div>
                            <h3 className={styles.categoryTitle}>Himalayan Charters (Nepal)</h3>
                            <p className={styles.categoryDescription}>Sightseeing & Cross-Border Services</p>
                            <div className={styles.himalayanSubGrid}>
                                <div className={styles.himalayanSubSection}>
                                    <h4 className={styles.subCategoryTitle}>Everest Aerial Tour (1.5 hrs)</h4>
                                    <ul className={styles.subCategoryList}>
                                        <li>Fly over Everest, Lhotse, Makalu</li>
                                        <li>Optional Everest View Hotel stop</li>
                                        <li>Champagne & certificates available</li>
                                    </ul>
                                </div>
                                <div className={styles.himalayanSubSection}>
                                    <h4 className={styles.subCategoryTitle}>Pokhara Scenic Flight</h4>
                                    <ul className={styles.subCategoryList}>
                                        <li>Views of Fewa Lake, ABC, Machapuchare</li>
                                        <li>Optional hike or meditation add-on</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div> {/* End Itineraries Category Grid */}

                    {/* Booking Process Div */}
                    <div className={styles.bookingSection}>
                        <div className={styles.bookingIconWrapper}>
                            <FaCalendarCheck className={styles.bookingMainIcon} />
                        </div>
                        <h3 className={styles.bookingTitle}>Seamless Booking Process</h3>
                        <p className={styles.bookingDescription}>Ready to embark? Planning your exclusive journey is simple:</p>
                        <ol className={styles.bookingList}>
                            <li>
                                <FaMapMarkerAlt className={styles.bookingStepIcon} />
                                <span>Visit our website:</span> <a href="https://www.cunnected.com" className={styles.link} target="_blank" rel="noopener noreferrer">www.cunnected.com</a>
                            </li>
                            <li>
                                <FaPhoneVolume className={styles.bookingStepIcon} />
                                <span>Call or WhatsApp:</span> +91-92205 51799 | +971 55454 9426
                            </li>
                            <li>
                                <FaEnvelopeOpenText className={styles.bookingStepIcon} />
                                <span>Email your inquiry:</span> <a href="mailto:bookings@cunnected.com" className={styles.link}>bookings@cunnected.com</a>
                            </li>
                            <li>
                                <FaRoute className={styles.bookingStepIcon} />
                                <span>Select</span> your preferred aircraft & route.
                            </li>
                            <li>
                                <FaCheckDouble className={styles.bookingStepIcon} />
                                <span>Confirm & Relax</span> – We handle all the details!
                            </li>
                        </ol>
                    </div>

                    {/* Testimonials Section */}
                    <div className={styles.testimonialsSection}>
                        <h3 className={styles.testimonialsTitle}>Client Experiences</h3>
                        <div className={styles.testimonialsGrid}>
                            <blockquote className={styles.testimonialCard}>
                                <p className={styles.testimonialText}>“Flying to Kedarnath with Cunnected Air Charters was a once-in-a-lifetime experience. Seamless and spiritual.”</p>
                                <footer className={styles.testimonialAuthor}>– Aarti Deshmukh</footer>
                            </blockquote>
                            <blockquote className={styles.testimonialCard}>
                                <p className={styles.testimonialText}>“Our corporate charter to Hyderabad was efficient, classy, and punctual. Impressed with the service.”</p>
                                <footer className={styles.testimonialAuthor}>– Rajeev Menon</footer>
                            </blockquote>
                        </div>
                    </div>

                    {/* Signature Line */}
                    <div className={styles.signatureSection}>
                        <h4 className={styles.signatureText}>
                            Cunnected Air Charters – <span className={styles.signatureHighlight}>Your Journey, Elevated.</span>
                        </h4>
                    </div>
                </div> {/* End of container */}
            </section> {/* End of itineraries section */}

            
        </div>
    );
};

export default VisaPage;