import React, { useState, useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { textdb, auth } from '../firebase';
import { collection } from 'firebase/firestore';
import './DisplayPackege.css';
import { Link, useNavigate } from 'react-router-dom';
import { CiCalendarDate } from "react-icons/ci";
import { Helmet } from 'react-helmet';
import { FaArrowRight } from "react-icons/fa";
import Load from '../Load/Load';

// Helper function to generate a slug (same as in UploadPackages)
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const DisplayPackege = () => {
  const history = useNavigate();
  const currentUser = auth.currentUser;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []); 

  const [Travelpackage, loading, error] = useCollection(collection(textdb, 'Travelpackage'));

  const truncateText = (text, maxLength) => {
    const words = text.split(' ');
    if (words.length > maxLength) {
      return words.slice(0, maxLength).join(' ') + '...';
    }
    return text;
  };

  return (
    <div className='main-d-Service'>
      <div className='main-service-heading'> 
        <div className='sub-service-heading'>
          <p className="title-service">Travelpackage</p>
          <p className="title-service1">
            Explore Our <span className='title-step-color'> Travelpackage </span>
          </p>
        </div>
      </div>
      {loading && <Load />}
      {error && <p>Error fetching Travelpackage</p>}
      {Travelpackage && (
        <div className='d-Service'>
          {Travelpackage.docs.map((doc) => {
            const data = doc.data();
            // Use stored slug or generate one on the fly if missing.
            const slug = data.slug ? data.slug : generateSlug(data.title);
            return (
              <Link
                key={doc.id}
                style={{ textDecoration: "none", color: "black" }}
                to={`/travel-package/${slug}`}
                className='Service-link'
              >
                <div data-aos='fade-up' className='d-Service-card'>
                  <img
                    loading="lazy"
                    className='d-Service-card-image'
                    src={data.iconImageUrl}
                    alt={data.title}
                    style={{ maxWidth: '100%' }}
                  />
                  <div className='d-Service-data'>
                    <div className='d-round-btn'>
                      <FaArrowRight />
                    </div>
                    <h3 className='d-Service-title'>{data.title}</h3>
                    <p className='d-Service-time'>
                      <span className='d-Service-icon'><CiCalendarDate /></span>
                      {data.timestamp &&
                        new Date(data.timestamp.toDate()).toLocaleString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                    </p>
                    <p className='d-Service-p'>{truncateText(data.p1, 9)}</p>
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
