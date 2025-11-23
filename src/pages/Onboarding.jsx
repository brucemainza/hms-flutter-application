import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";

export default function Onboarding() {
  const navigate = useNavigate();

  // Function for the main "Sign Up" or "Get Started" button
  const handleStartOnboarding = () => {
    // Navigates to the user type selection page
    navigate("/user-type");
  };

  // Function for the "Sign In" button
  const handleSignIn = () => {
    // Navigates to the Login page
    navigate("/login");
  };

  return (
    <div className="flex flex-col justify-center items-center h-screen mx-auto max-w-md px-6">
      <div className="w-full h-52 rounded-sm bg-sidebar-border mb-3">
        {/* {image here} */}
      </div>

      <div className="flex flex-col justify-center flex-items-center mb-6 text-center px-4">
        <h1 className="text-2xl font-semibold mb-2 ">
          Find Your Perfect Hostel, Stress-Free
        </h1>
        <p className="text-sm/4 text-muted-foreground">
          Sign up to explore available hostels, compare options, and apply in
          just a few taps. Your next home away from home starts here.
        </p>
      </div>
      <Button
        type="button"
        className="w-full h-12 text-md"
        href="/OnboardingUserType"
        onClick={handleStartOnboarding}
      >
        Get Started
      </Button>
      <p className="text-sm/4 text-muted-foreground mt-2">
        Already have an account?{" "}
        <a href="" className="text-primary" onClick={handleSignIn}>
          Sign up
        </a>
      </p>
    </div>
  );
}
