import React, { useState, useEffect } from "react";
import "../styles/navbar.css";

const Navbar = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle button click
  const handleButtonClick = () => {
    if (isMobile) {
      // Redirect to mobile app page
      window.location.href = "/get-app";
    } else {
      // Redirect to login page
      window.location.href = "/login";
    }
  };

  return (
    <nav className="navbar">
      <h1 className="navbar-title">Hostel Management System</h1>
      <button className="navbar-btn" onClick={handleButtonClick}>
        {isMobile ? "Download App" : "Login"}
      </button>
    </nav>
  );
};

export default Navbar;
