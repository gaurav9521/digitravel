import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc, collection } from 'firebase/firestore';
import { textdb } from '../../firebase';
import DOMPurify from 'dompurify';
import './HotelRoomDetail.css';
import { useCollection } from 'react-firebase-hooks/firestore';
import { CiCalendarDate } from 'react-icons/ci';
import { Helmet } from 'react-helmet';
import Slider from 'react-slick';
import { FaSnowflake, FaTv, FaBath, FaWifi } from 'react-icons/fa';

export const HotelRoomDetail = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [rooms, loading, error] = useCollection(collection(textdb, 'Rooms'));

  // Fetch room details using the roomId (which is used as a slug)
  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        const docRef = doc(textdb, 'Rooms', roomId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRoom(docSnap.data());
        } else {
          console.log('No such document!');
        }
      } catch (error) {
        console.error('Error fetching document:', error);
      }
    };

    fetchRoomDetails();
  }, [roomId]);

  if (!room) {
    return <div>Loading...</div>;
  }

  // Handle "Book Now" click
  const handleBooking = (roomId, roomTitle) => {
    navigate(`/booking/${roomId}`, { state: { roomTitle } });
  };

  // Carousel settings for displaying multiple images
  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  return (
    <div className="hotelRoomDetail">
      <Helmet>
        <meta charSet="utf-8" />
        <title>{room.title}</title>
        <meta name="description" content={room.p1 || 'Room details page'} />
      </Helmet>

      <div className="room-detail-hero">
        <div className="main-room-detail-title-hero">
          <h1 className="main-room-detail-title-hero-h1">{room.title}</h1>
          <div className="book-btn-container">
            <button onClick={() => handleBooking(roomId, room.title)} className="btn-book">
              Book Now →
            </button>
          </div>
        </div>
      </div>

      <div className="room-details-sub">
        <div data-aos="fade-up" className="detail">
          {/* Carousel displaying multiple images */}
          <Slider {...carouselSettings}>
            {room.imageUrls &&
              room.imageUrls.map((imageUrl, index) => (
                <img
                  key={index}
                  src={imageUrl}
                  alt={`image-${index}`}
                  className="room-card-image"
                  style={{ width: '100%', borderRadius: '10px' }}
                />
              ))}
          </Slider>

          <div className="data-text-container">
            <h2>{room.title}</h2>
            <p>{room.p1}</p>
            <div
              className="room-quill"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(room.content) }}
            />

            {/* Amenities Section */}
            <div className="room-amenities-section">
              <h3>Amenities:</h3>
              <div className="room-amenities-list">
                {room.amenities?.ac && (
                  <div className="room-amenity">
                    <FaSnowflake className="amenity-icon" /> AC
                  </div>
                )}
                {room.amenities?.tv && (
                  <div className="room-amenity">
                    <FaTv className="amenity-icon" /> TV
                  </div>
                )}
                {room.amenities?.geyser && (
                  <div className="room-amenity">
                    <FaBath className="amenity-icon" /> Geyser
                  </div>
                )}
                {room.amenities?.wifi && (
                  <div className="room-amenity">
                    <FaWifi className="amenity-icon" /> WiFi
                  </div>
                )}
              </div>
            </div>
            {/* End of Amenities Section */}
          </div>
        </div>

        <div className="room-short-data">
          <button onClick={() => handleBooking(roomId, room.title)} className="btn-book">
            Book Now →
          </button>
          <h2>Other Rooms</h2>
          <div>
            {loading && <p>Loading...</p>}
            {error && <p>Error fetching Rooms</p>}
            {rooms && (
              <div className="details-d1-room">
                {rooms.docs.map((roomDoc) => {
                  const data = roomDoc.data();
                  return (
                    <Link
                      style={{ textDecoration: 'none' }}
                      to={`/room/${roomDoc.id}`}
                      className="room-link"
                      key={roomDoc.id}
                    >
                      <div data-aos="fade-up" className="details-room-card">
                        <img
                          className="room-card-image"
                          src={data.iconImageUrl}
                          alt={data.title}
                          style={{ maxWidth: '100%' }}
                        />
                        <div className="details-room-data">
                          <h3 className="details-room-title">{data.title}</h3>
                          <p className="details-room-time">
                            <span className="room-icon">
                              <CiCalendarDate />
                            </span>
                            {data.timestamp &&
                              new Date(data.timestamp.toDate()).toLocaleString('en-US', {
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
