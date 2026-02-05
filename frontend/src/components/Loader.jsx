import React from "react";
import "./Loader.css";

const Loader = ({ message = "Loading..." }) => {
  return (
    <div className="loader-container">
      <div className="loader-content">
        <div className="loader"></div>
        {message && <p className="loader-text">{message}</p>}
      </div>
    </div>
  );
};

export default Loader;
