import React, { useState, useEffect, useRef } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb, storage } from '../firebase';
import { doc, setDoc, collection, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import './UploadFlight.css';

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const UploadFlight = () => {
  // Basic fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  // New field for Offer option
  const [isOffer, setIsOffer] = useState("No");
  
  // Content using Quill
  const [content, setContent] = useState('');
  const quillRef = useRef(null);
  const [quillInstance, setQuillInstance] = useState(null);

  // File fields
  const [icon, setIcon] = useState(null);
  const [images, setImages] = useState([]); // multiple image files
  const [editFlightId, setEditFlightId] = useState(null);

  // Previews
  const [iconPreview, setIconPreview] = useState(null);
  const [imagesPreviews, setImagesPreviews] = useState([]);

  // Listen to the 'Flights' collection
  const [flights, flightsLoading, flightsError] = useCollection(
    collection(textdb, 'Flights')
  );

  // Initialize Quill editor
  useEffect(() => {
    if (quillRef.current && !quillInstance) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
        },
      });
      quill.on('text-change', () => {
        setContent(quill.root.innerHTML);
      });
      setQuillInstance(quill);
    }
  }, [quillRef, quillInstance]);

  // Create preview for icon file
  useEffect(() => {
    if (icon) {
      const url = URL.createObjectURL(icon);
      setIconPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setIconPreview(null);
    }
  }, [icon]);

  // Create previews for multiple images
  useEffect(() => {
    if (images && images.length > 0) {
      const previews = images.map((img) => URL.createObjectURL(img));
      setImagesPreviews(previews);
      return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
    } else {
      setImagesPreviews([]);
    }
  }, [images]);

  // Handlers for file inputs
  const handleIconChange = (e) => {
    if (e.target.files.length > 0) {
      setIcon(e.target.files[0]);
    }
  };

  const handleImagesChange = (e) => {
    if (e.target.files.length > 0) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleUpload = async () => {
    // Ensure required fields are provided.
    if (
      !title ||
      !description ||
      !content ||
      (!icon && !editFlightId) ||
      (images.length === 0 && !editFlightId)
    ) {
      toast.error('Please fill in all fields');
      return;
    }

    toast.info('Processing...', { autoClose: 3000 });
    try {
      let iconUrl, imagesUrls;
      if (icon) {
        const iconRef = ref(storage, `Flight_icons/${icon.name}`);
        await uploadBytes(iconRef, icon);
        iconUrl = await getDownloadURL(iconRef);
      }
      if (images && images.length > 0) {
        const uploadPromises = images.map(async (img) => {
          const imageRef = ref(storage, `Flight_images/${img.name}`);
          await uploadBytes(imageRef, img);
          return getDownloadURL(imageRef);
        });
        imagesUrls = await Promise.all(uploadPromises);
      }
      const flightRef = editFlightId
        ? doc(textdb, 'Flights', editFlightId)
        : doc(collection(textdb, 'Flights'));

      // For editing, if new files aren’t provided, retain old URLs.
      if (editFlightId) {
        const currentDoc = await getDoc(flightRef);
        const currentData = currentDoc.exists() ? currentDoc.data() : {};
        if (!icon) iconUrl = currentData.iconUrl;
        if (!images || images.length === 0) imagesUrls = currentData.imagesUrls;
      }

      const timestamp = new Date();
      const slug = generateSlug(title);

      await setDoc(flightRef, {
        title,
        slug,
        description,
        content,
        iconUrl,
        imagesUrls,
        isOffer, // Store the offer option here
        timestamp,
      });

      toast.success(
        editFlightId ? 'Flight updated successfully!' : 'Flight uploaded successfully!'
      );

      // Reset fields
      setTitle('');
      setDescription('');
      setContent('');
      setIcon(null);
      setImages([]);
      setEditFlightId(null);
      setIsOffer("No");
      if (quillInstance) quillInstance.setContents([]);
    } catch (error) {
      console.error('Error processing Flight:', error);
      toast.error('Error processing Flight');
    }
  };

  const handleEdit = (flight) => {
    setTitle(flight.title);
    setDescription(flight.description);
    setEditFlightId(flight.id);
    setIconPreview(flight.iconUrl);
    setImagesPreviews(flight.imagesUrls || []);
    setContent(flight.content);
    setIsOffer(flight.isOffer || "No");
    if (quillInstance) {
      quillInstance.root.innerHTML = flight.content;
    }
  };

  const handleDelete = async (flightId, iconUrl, imagesUrls) => {
    try {
      const flightRef = doc(textdb, 'Flights', flightId);
      await deleteDoc(flightRef);
      if (iconUrl) {
        const iconPath = decodeURIComponent(
          iconUrl.split('/o/')[1].split('?')[0]
        );
        const iconRef = ref(storage, iconPath);
        await deleteObject(iconRef);
      }
      if (imagesUrls && imagesUrls.length > 0) {
        for (const url of imagesUrls) {
          const imagePath = decodeURIComponent(
            url.split('/o/')[1].split('?')[0]
          );
          const imageRef = ref(storage, imagePath);
          await deleteObject(imageRef);
        }
      }
      toast.success('Flight deleted successfully!');
    } catch (error) {
      console.error('Error deleting Flight:', error);
      toast.error('Error deleting Flight');
    }
  };

  return (
    <div className="flight-upload-container">
      <div className="flight-form">
        <h2 className="flight-form__title">
          {editFlightId ? 'Edit Flight' : 'Upload Flight'}
        </h2>

        {/* Title & Description */}
        <div className="flight-row">
          <div className="flight-field-half">
            <label className="flight-label">Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flight-input"
              placeholder="Enter title"
            />
          </div>
          <div className="flight-field-half">
            <label className="flight-label">Description:</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flight-input"
              placeholder="Enter description"
            />
          </div>
        </div>

        {/* Offer Option */}
        <div className="flight-row">
          <div className="flight-field-full">
            <label className="flight-label">Is this an offer?</label>
            <select
              value={isOffer}
              onChange={(e) => setIsOffer(e.target.value)}
              className="flight-input"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
        </div>

        {/* Icon & Multiple Images */}
        <div className="flight-row">
          <div className="flight-field-half">
            <label className="flight-label">Icon:</label>
            <div className="flight-file-input-wrapper">
              <input
                type="file"
                onChange={handleIconChange}
                className="flight-input-file"
                id="icon-file-input"
              />
              <label htmlFor="icon-file-input" className="flight-file-input-label">
                {icon ? icon.name : 'Choose Icon'}
              </label>
            </div>
            {iconPreview && (
              <img
                src={iconPreview}
                alt="Icon Preview"
                className="flight-image-preview"
              />
            )}
          </div>
          <div className="flight-field-half">
            <label className="flight-label">Images:</label>
            <div className="flight-file-input-wrapper">
              <input
                type="file"
                multiple
                onChange={handleImagesChange}
                className="flight-input-file"
                id="images-file-input"
              />
              <label htmlFor="images-file-input" className="flight-file-input-label">
                {images.length > 0
                  ? `${images.length} files selected`
                  : 'Choose Images'}
              </label>
            </div>
            <div className="flight-images-preview">
              {imagesPreviews.map((imgUrl, index) => (
                <img
                  key={index}
                  src={imgUrl}
                  alt={`Preview ${index + 1}`}
                  className="flight-image-preview"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Quill Editor for Content */}
        <div className="flight-field">
          <label className="flight-label">Content:</label>
          <div ref={quillRef} className="flight-editor" />
        </div>

        <button className="flight-button" onClick={handleUpload}>
          {editFlightId ? 'Update' : 'Upload'}
        </button>
      </div>

      <hr className="flight-divider" />

      <h2 className="flight-list-title">Flight List</h2>
      {flightsLoading && <p className="flight-loading">Loading...</p>}
      {flightsError && <p className="flight-error">Error fetching Flights</p>}
      {flights && (
        <div className="flight-service-list">
          {flights.docs.map((flightDoc) => {
            const data = flightDoc.data();
            const slug = data.slug ? data.slug : generateSlug(data.title);
            return (
              <div key={flightDoc.id} className="flight-service-card">
                {data.iconUrl && (
                  <img
                    src={data.iconUrl}
                    alt="Icon"
                    className="flight-service-icon"
                  />
                )}
                <h3 className="flight-service-title">{data.title}</h3>
                <p className="flight-service-desc">{data.description}</p>
                <div className="flight-service-images">
                  {data.imagesUrls &&
                    data.imagesUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Flight ${idx + 1}`}
                        className="flight-service-img"
                      />
                    ))}
                </div>
                <p className="flight-service-time">
                  {data.timestamp &&
                    new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                </p>
                <button
                  className="flight-button-small"
                  onClick={() => handleEdit({ id: flightDoc.id, ...data })}
                >
                  Edit
                </button>
                <button
                  className="flight-button-small"
                  onClick={() =>
                    handleDelete(flightDoc.id, data.iconUrl, data.imagesUrls)
                  }
                >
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

export default UploadFlight;
