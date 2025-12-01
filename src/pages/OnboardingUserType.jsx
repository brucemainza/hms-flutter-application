// src/pages/OnboardingUserType.jsx - UPDATED FOR BACK NAVIGATION

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Home } from "lucide-react";

import { Button } from "../components/ui/button";
import RadioCard from "../components/RadioCard";

export default function OnboardingUserType() {
  const navigate = useNavigate();
  const [selectedUserType, setSelectedUserType] = useState("tenant"); // Initialized to 'tenant' as per previous code

  // 🔑 NEW: Function to handle navigation back to the initial Onboarding screen
  const handleBack = () => {
    navigate("/onboarding"); // Assuming Onboarding.jsx is at the route "/onboarding"
  };

  // Define the options array for the RadioCard
  const userTypeOptions = [
    {
      value: "tenant",
      label: "Tenant",
      description: "I'm looking for or renting a hostel room.",
      icon: <User size={24} className="text-muted-foreground" />,
    },
    {
      value: "landlord",
      label: "Landlord",
      description: "I manage or own one or more hostels.",
      icon: <Home size={24} className="text-muted-foreground" />,
    },
  ];

  // Function called when user clicks 'Continue'
  const handleContinue = () => {
    if (selectedUserType === "tenant") {
      navigate("/onboarding/tenant");
    } else if (selectedUserType === "landlord") {
      navigate("/onboarding/landlord");
    } else {
      alert("Please select a user type to continue.");
    }
  };

  return (
    // 🔑 CHANGE: Removed 'justify-center' from the main div to position the back button at the top
    <div className="flex flex-col items-center h-screen mx-auto max-w-md px-6 pt-10 pb-10">
      {/* 🔑 NEW: Back Button Container */}
      <div className="flex flex-row justify-start w-full mb-8">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="24px"
          viewBox="0 -960 960 960"
          width="24px"
          fill="var(--sidebar-accent-foreground)"
          className="cursor-pointer" // Add cursor-pointer for visual feedback
          onClick={handleBack} // Call the back handler
        >
          <path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
        </svg>
      </div>

      <div className="flex flex-col items-center w-full">
        <div>
          <h1 className="text-2xl text-center font-semibold mb-2 ">
            Let's get started!
          </h1>
          <p className="text-sm/4 text-center text-muted-foreground">
            Choose the option that best describes you to customize your
            experience.
          </p>
        </div>
        <div className="bg-background my-6 w-full p-4 rounded-lg shadow-md">
          <RadioCard
            options={userTypeOptions}
            value={selectedUserType}
            onValueChange={setSelectedUserType}
            defaultValue="tenant"
          />
        </div>
        <Button
          type="button"
          className="w-full h-12 text-md"
          onClick={handleContinue}
          disabled={!selectedUserType}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
