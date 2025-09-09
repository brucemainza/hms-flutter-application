import React, { useEffect, useState } from "react";
import { NormalButton } from "../Components/NormalButton";
import "./Style.css";

export const WelcomeScreen = () => {
  // State to store current theme
  const [mode, setMode] = useState("light");

  useEffect(() => {
    // Function to check system preference
    const checkTheme = (e) => {
      setMode(e.matches ? "dark" : "light");
    };

    // Match media query for dark mode
    const darkModeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    // Set initial mode
    setMode(darkModeMediaQuery.matches ? "dark" : "light");

    // Listen for changes
    darkModeMediaQuery.addEventListener("change", checkTheme);

    // Cleanup listener on unmount
    return () => darkModeMediaQuery.removeEventListener("change", checkTheme);
  }, []);

  return (
    <div className={`welcome-screen ${mode}`}>
      <div className="frame-wrapper">
        <div className="frame">
          <div className="rectangle" />

          <p className="find-your-perfect">
            Find Your Perfect Hostel, <br />
            Stress-Free
          </p>

          <p className="description">
            Sign up to explore available hostels, compare options, and apply in
            just a few taps. Your next home away from home starts here.
          </p>

          <NormalButton button="default" className="normal-button-instance" mode={mode} />

          <p className="already-have-an">
            <span className="span">Already have an account?</span>
            <span className="text-wrapper-2">&nbsp;</span>
            <span className="text-wrapper-3">Log in</span>
          </p>
        </div>
      </div>
    </div>
  );
};
