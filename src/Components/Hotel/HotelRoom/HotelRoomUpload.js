import React, { useEffect, useRef, useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { storage, textdb } from '../../firebase';
import { doc, setDoc, collection, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './HotelRoomUpload.css';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { FaSnowflake, FaTv, FaBath, FaWifi, FaTimes } from 'react-icons/fa';

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const HotelRoomUpload = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [p1, setP1] = useState('');
  const [price, setPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [images, setImages] = useState([]); // Multiple images
  const [iconImage, setIconImage] = useState(null);
  const [editRoomId, setEditRoomId] = useState(null);
  const [rooms, loading, error] = useCollection(collection(textdb, 'Rooms'));

  // New state for amenities, hotel type and offer
  const [amenities, setAmenities] = useState({
    ac: false,
    tv: false,
    geyser: false,
    wifi: false
  });
  const [hotelType, setHotelType] = useState('3-star');
  const [isOffer, setIsOffer] = useState('No'); // New field

  // For inline error messages
  const [formErrors, setFormErrors] = useState({});

  // Quill editor ref and instance
  const quillRef = useRef(null);
  const [quillInstance, setQuillInstance] = useState(null);

  useEffect(() => {
    if (quillRef.current && !quillInstance) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link'],
            ['clean'],
          ],
        },
      });
      quill.on('text-change', () => {
        setContent(quill.root.innerHTML);
      });
      setQuillInstance(quill);
    }
  }, [quillInstance]);

  // Inline validation before upload
  const validateForm = () => {
    let errors = {};
    if (!title.trim()) errors.title = 'Title is required';
    if (!p1.trim()) errors.p1 = 'Description is required';
    if (!price) errors.price = 'Price is required';
    if (!discountedPrice) errors.discountedPrice = 'Discounted Price is required';
    if (!content.trim() || content === '<p><br></p>') errors.content = 'Content is required';
    if (!images.length && !editRoomId) errors.images = 'At least one image is required';
    if (!iconImage && !editRoomId) errors.iconImage = 'Icon image is required';
    return errors;
  };

  const handleImageChange = (e) => {
    if (e.target.files.length > 0) {
      setImages([...images, ...Array.from(e.target.files)]);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const handleIconImageChange = (e) => {
    if (e.target.files.length > 0) {
      setIconImage(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toast.error('Please correct the highlighted errors.');
      return;
    }
    setFormErrors({});
    toast.info('Processing...', { autoClose: 3000 });

    try {
      let imageUrls = [];
      let iconImageUrl;

      if (images.length > 0) {
        for (const image of images) {
          const imageRef = ref(storage, `Room_images/${image.name}`);
          await uploadBytes(imageRef, image);
          const imageUrl = await getDownloadURL(imageRef);
          imageUrls.push(imageUrl);
        }
      }

      if (iconImage) {
        const iconImageRef = ref(storage, `Room_icons/${iconImage.name}`);
        await uploadBytes(iconImageRef, iconImage);
        iconImageUrl = await getDownloadURL(iconImageRef);
      }

      const timestamp = new Date();
      const slug = generateSlug(title);
      const roomRef = editRoomId
        ? doc(textdb, 'Rooms', editRoomId)
        : doc(textdb, 'Rooms', slug);

      if (editRoomId) {
        const currentDoc = await getDoc(roomRef);
        const currentData = currentDoc.exists() ? currentDoc.data() : {};
        if (!images.length) imageUrls = currentData.imageUrls;
        if (!iconImage) iconImageUrl = currentData.iconImageUrl;
      }

      await setDoc(roomRef, {
        title,
        slug,
        content,
        p1,
        price,
        discountedPrice,
        imageUrls: imageUrls.length > 0 ? imageUrls : [],
        iconImageUrl: iconImageUrl || '',
        amenities,
        hotelType,
        isOffer, // New field added here
        timestamp,
      });

      toast.success(editRoomId ? 'Room updated successfully!' : 'Room uploaded successfully!');
      // Reset fields
      setTitle('');
      setContent('');
      setP1('');
      setPrice('');
      setDiscountedPrice('');
      setImages([]);
      setIconImage(null);
      setEditRoomId(null);
      setAmenities({ ac: false, tv: false, geyser: false, wifi: false });
      setHotelType('3-star');
      setIsOffer('No');
      if (quillInstance) quillInstance.setContents([]);
    } catch (error) {
      console.error('Error processing Room:', error);
      toast.error('Error processing Room');
    }
  };

  const handleEdit = (room) => {
    setTitle(room.title);
    setContent(room.content);
    setP1(room.p1);
    setPrice(room.price);
    setDiscountedPrice(room.discountedPrice);
    setEditRoomId(room.id);
    if (room.amenities) setAmenities(room.amenities);
    if (room.hotelType) setHotelType(room.hotelType);
    if (room.isOffer) setIsOffer(room.isOffer);
    if (quillInstance) {
      quillInstance.root.innerHTML = room.content;
    }
  };

  const handleDelete = async (roomId, imageUrls, iconImageUrl) => {
    try {
      const roomRef = doc(textdb, 'Rooms', roomId);
      await deleteDoc(roomRef);

      imageUrls.forEach(async (imageUrl) => {
        const fileName = imageUrl.split('/').pop().split('?')[0];
        const imageRef = ref(storage, `Room_images/${fileName}`);
        await deleteObject(imageRef);
      });

      if (iconImageUrl) {
        const fileName = iconImageUrl.split('/').pop().split('?')[0];
        const iconImageRef = ref(storage, `Room_icons/${fileName}`);
        await deleteObject(iconImageRef);
      }

      toast.success('Room deleted successfully!');
    } catch (error) {
      console.error('Error deleting Room:', error);
      toast.error('Error deleting Room');
    }
  };

  return (
    <div className='hru-main-container'>
      <div className='hru-main-content'>
        <div className='hru-upload-header'>
          <h2>{editRoomId ? 'Edit Room' : 'Upload Room'}</h2>
        </div>
        <div className='hru-upload-grid'>
          <div className='hru-field hru-fullwidth'>
            <label htmlFor="title">Title:</label>
            <input
              id="title"
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter room title"
              aria-describedby="titleError"
            />
            {formErrors.title && <span id="titleError" className="hru-error">{formErrors.title}</span>}
          </div>

          <div className='hru-field hru-fullwidth'>
            <label htmlFor="description">Description:</label>
            <input
              id="description"
              type='text'
              value={p1}
              onChange={(e) => setP1(e.target.value)}
              placeholder="Enter a brief description"
              aria-describedby="descError"
            />
            {formErrors.p1 && <span id="descError" className="hru-error">{formErrors.p1}</span>}
          </div>

          <div className='hru-field'>
            <label htmlFor="price">Price:</label>
            <input
              id="price"
              type='number'
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              aria-describedby="priceError"
            />
            {formErrors.price && <span id="priceError" className="hru-error">{formErrors.price}</span>}
          </div>

          <div className='hru-field'>
            <label htmlFor="discountedPrice">Discounted Price:</label>
            <input
              id="discountedPrice"
              type='number'
              value={discountedPrice}
              onChange={(e) => setDiscountedPrice(e.target.value)}
              placeholder="Enter discounted price"
              aria-describedby="discountError"
            />
            {formErrors.discountedPrice && <span id="discountError" className="hru-error">{formErrors.discountedPrice}</span>}
          </div>

          {/* Amenities Section */}
          <div className='hru-field hru-fullwidth'>
            <label>Amenities:</label>
            <div className='hru-amenities'>
              <label>
                <input
                  type='checkbox'
                  name='ac'
                  checked={amenities.ac}
                  onChange={(e) => setAmenities({ ...amenities, ac: e.target.checked })}
                />
                <FaSnowflake className='hru-amenity-icon' /> AC
              </label>
              <label>
                <input
                  type='checkbox'
                  name='tv'
                  checked={amenities.tv}
                  onChange={(e) => setAmenities({ ...amenities, tv: e.target.checked })}
                />
                <FaTv className='hru-amenity-icon' /> TV
              </label>
              <label>
                <input
                  type='checkbox'
                  name='geyser'
                  checked={amenities.geyser}
                  onChange={(e) => setAmenities({ ...amenities, geyser: e.target.checked })}
                />
                <FaBath className='hru-amenity-icon' /> Geyser
              </label>
              <label>
                <input
                  type='checkbox'
                  name='wifi'
                  checked={amenities.wifi}
                  onChange={(e) => setAmenities({ ...amenities, wifi: e.target.checked })}
                />
                <FaWifi className='hru-amenity-icon' /> WiFi
              </label>
            </div>
          </div>

          {/* Hotel Type Section */}
          <div className='hru-field hru-fullwidth'>
            <label htmlFor="hotelType">Hotel Type:</label>
            <select
              id="hotelType"
              value={hotelType}
              onChange={(e) => setHotelType(e.target.value)}
            >
              <option value="3-star">3 Star</option>
              <option value="4-star">4 Star</option>
              <option value="5-star">5 Star</option>
            </select>
          </div>

          {/* Offer Option Section */}
          <div className='hru-field hru-fullwidth'>
            <label htmlFor="isOffer">Is this offer?</label>
            <select
              id="isOffer"
              value={isOffer}
              onChange={(e) => setIsOffer(e.target.value)}
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>

          <div className='hru-field hru-fullwidth'>
            <label>Main Images:</label>
            <input type='file' multiple onChange={handleImageChange} />
            {formErrors.images && <span className="hru-error">{formErrors.images}</span>}
            <div className="hru-image-preview">
              {images.map((image, index) => (
                <div key={index} className="hru-preview-wrapper">
                  <img src={URL.createObjectURL(image)} alt={`preview ${index}`} className="hru-preview-image" />
                  <button type="button" className="hru-remove-image" onClick={() => removeImage(index)}>
                    <FaTimes />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className='hru-field hru-fullwidth'>
            <label>Icon Image:</label>
            <input type='file' onChange={handleIconImageChange} />
            {formErrors.iconImage && <span className="hru-error">{formErrors.iconImage}</span>}
          </div>

          <div className='hru-field hru-fullwidth'>
            <label>Content:</label>
            <div ref={quillRef} className="custom-quill" />
            {formErrors.content && <span className="hru-error">{formErrors.content}</span>}
          </div>
        </div>
        <button className='hru-upload-btn' onClick={handleUpload}>
          {editRoomId ? 'Update' : 'Upload'}
        </button>
      </div>
      <hr />

      <h2>Room List</h2>
      {loading && <p>Loading...</p>}
      {error && <p>Error fetching Rooms</p>}
      {rooms && (
        <div className='hru-room-list'>
          {rooms.docs.map((room) => {
            const data = room.data();
            return (
              <div key={room.id} className='hru-room-card'>
                <img src={data.iconImageUrl} alt="Icon" className="hru-icon-img" />
                <img src={data.imageUrls[0]} alt={data.title} style={{ maxWidth: '100%' }} />
                <p className='hru-time'>
                  {data.timestamp &&
                    new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                </p>
                <h3 className='hru-room-title'>{data.title}</h3>
                <p className='hru-room-desc'>{data.p1}</p>
                <p className='hru-room-price'>Price: {data.price}</p>
                <p className='hru-room-discounted-price'>Discounted Price: {data.discountedPrice}</p>
                <p className='hru-room-amenities'>
                  Amenities: {data.amenities && Object.entries(data.amenities)
                    .filter(([key, value]) => value)
                    .map(([key]) => key.toUpperCase())
                    .join(', ')}
                </p>
                <p className='hru-room-hotel-type'>Hotel Type: {data.hotelType}</p>
                <p className='hru-room-offer'>Offer: {data.isOffer}</p>
                <button className='hru-edit-btn' onClick={() => handleEdit({ id: room.id, ...data })}>
                  Edit
                </button>
                <button className='hru-delete-btn' onClick={() => handleDelete(room.id, data.imageUrls, data.iconImageUrl)}>
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default HotelRoomUpload;
