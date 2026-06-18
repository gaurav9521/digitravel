import React from 'react';
import { Link } from 'react-router-dom';
import './Unauthorized.css';

const Unauthorized = () => {
  return (
    <div className="unauthorized-container">
      <div className="unauthorized-content">
        {/* You can replace the image URL with a custom graphic if desired */}
        <img
          src="https://media.giphy.com/media/lvQe7YwEEJoaIluvs6/giphy.gif?cid=790b7611n0kvr2ydfdzqbtf4fum5xl1pseq4bbitgtd6dodp&ep=v1_gifs_search&rid=giphy.gif&ct=g"
          alt="Unauthorized"
          className="unauthorized-image"
        />
        <h1 className="unauthorized-heading">Oops!</h1>
        <p className="unauthorized-text">
          You are not authorized to visit this page.
        </p>
        <p className="unauthorized-text">
          Please login if you are an admin.
        </p>
        <Link to="/login" className="unauthorized-button">
          Login as Admin
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
