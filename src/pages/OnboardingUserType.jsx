import React from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../components/ui/button";
import RadioCard from "../components/RadioCard";

export default function OnboardingUserType() {
  const navigate = useNavigate();

  // Function called when user selects 'Tenant'
  const handleSelectTenant = () => {
    // Navigates to the Tenant registration form
    navigate("/onboarding/tenant");
  };

  // // Function called when user selects 'Landlord'
  // const handleSelectLandlord = () => {
  //   // Navigates to the Landlord registration form
  //   navigate("/onboarding/landlord");
  // };

  return (
    <div className="flex flex-col justify-center items-center h-screen mx-auto max-w-md px-6 ">
      <div>
        <h1 className="text-2xl text-center font-semibold mb-2 ">
          Let's get started!
        </h1>
        <p className="text-sm/4 text-center text-muted-foreground">
          {" "}
          Choose the option that best describes you to customize your
          experience.
        </p>
      </div>
      <div className="bg-background my-6 w-full p-4 rounded-lg shadow-md">
        <RadioCard />
      </div>
      <Button
        type="button"
        className="w-full h-12 text-md"
        href=""
        onClick={handleSelectTenant}
      >
        Continue
      </Button>
    </div>
  );
}
