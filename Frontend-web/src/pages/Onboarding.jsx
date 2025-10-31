import React from "react";
import Navbar from "../components/Navbar.jsx";
import "../styles/onboarding.css";

function Onboarding() {
  return (
    <>
      <Navbar />
      <main className="onboarding-container">
        <div className="onboarding-image" />
        <div className="onboarding-content">
          <h1>
            Find Your Perfect Hostel, <br /> Stress-Free
          </h1>
          <p>
            Sign up to explore available hostels, compare options, and apply in
            just a few taps. Your next home away from home starts here.
          </p>
          <button className="btn-primary btn-width">Get Started</button>
          <p className="login-text">
            Already have an account? <a href="/login">Log in</a>
          </p>
        </div>
        <div className="onboarding-image2" />
      </main>
    </>
  );
}

export default Onboarding;
