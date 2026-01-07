// src/pages/Login.jsx

import React, { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Label } from "../components/ui/label";
import InputComponent from "../components/InputComponent";
import ConfirmPasswordComponent from "../components/ConfirmPasswordComponent";

export default function Login() {
  const navigate = useNavigate();

  // --- UPDATED LOGIN HANDLERS ---
  const handleLogin = (userType) => {
    if (userType === "landlord") {
      navigate("/landlord/dashboard");
    } else if (userType === "tenant") {
      // Navigate to the new Tenant Dashboard
      navigate("/tenant/dashboard");
    }
  };

  const handleSignUpRedirect = () => {
    // Navigates to the user type selection page
    navigate("/onboarding");
  };

  const id = useId();
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <div className="flex flex-col justify-center items-center mx-auto max-w-md px-6 h-screen">
      <div className="flex flex-col justify-center flex-items-center mb-6 text-center px-4">
        <h1 className="text-2xl font-semibold mb-2 ">Welcome back!</h1>
        <p className="text-sm/4 text-muted-foreground">
          Log in to continue your hostel search and manage your applications.
        </p>
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Email Address"
          type="email"
          placeholder="janedoe@gmail.com"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <ConfirmPasswordComponent
          label="Password"
          // name="landlordPassword"
          // value={formData.landlordPassword}
          // onChange={handleChange}
        />
      </div>
      <div className="flex justify-between mb-8 w-full gap-2">
        <div className="flex items-center gap-2">
          <Checkbox
            id={`${id}-remember`}
            // 👇 PASS STATE AND HANDLER AS PROPS
            checked={rememberMe}
            onCheckedChange={setRememberMe}
          />{" "}
          <Label
            htmlFor={`${id}-remember`}
            className="font-normal text-muted-foreground"
          >
            Remember me{" "}
          </Label>
        </div>
        <a
          className=" text-sm text-primary underline hover:no-underline"
          href="#"
        >
          Forgot password?
        </a>
      </div>

      {/* --- TENANT BUTTON (Primary for testing new flow) --- */}
      <Button
        type="button"
        className="w-full h-12 text-md mb-3"
        onClick={() => handleLogin("tenant")} // Call handler with 'tenant'
      >
        Sign In as Tenant (Test)
      </Button>

      {/* --- LANDLORD BUTTON (Secondary/Current) --- */}
      <Button
        type="button"
        variant="secondary"
        className="w-full h-10 text-md"
        onClick={() => handleLogin("landlord")} // Call handler with 'landlord'
      >
        Sign In as Landlord
      </Button>

      <p className="text-sm/4 text-muted-foreground mt-2">
        Don't have an account?{" "}
        <a
          onClick={handleSignUpRedirect}
          className="text-primary underline hover:no-underline cursor-pointer"
        >
          Sign up
        </a>
      </p>
    </div>
  );
}
