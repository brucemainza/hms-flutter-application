import React, { useState, useCallback } from "react"; // IMPORT useCallback
import AboutYou from "./AboutYou";
import ContactDetails from "./ContactDetails";
import StudentVerification from "./StudentVerification";
import CreatePassword from "./CreatePassword";
import { Button } from "../../components/ui/button";

import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "../../components/ui/stepper";

const Form = () => {
  const [page, setPage] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const steps = [1, 2, 3, 4];

  // 1. CENTRALIZED STATE
  const [formData, setFormData] = useState({
    profilePic: null,
    fullName: "",
    email: "",
    nrcNumber: "",
    gender: "",
    dateOfBirth: "",
    phoneNumber: "",
    residentialAddress: "",
    emergencyContact: "",
    emergencyContactName: "",
    nameOfInstitution: "",
    programOfStudy: "",
    studentIdCard: null,
    password: "",
    confirmPassword: "",
    // Add all other field names here
  });

  // 2. GENERIC CHANGE HANDLER
  // 🔥 FIX 2: Wrap in useCallback
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  // Function to handle scrolling to the top
  const scrollToTop = () => {
    // Scrolls the entire browser window to the top-left corner (0, 0)
    window.scrollTo(0, 0);
  };

  // Function to move forward
  const handleNext = () => {
    // Only move forward if we're not already on the last step (4)
    if (currentStep < steps.length) {
      // Use the special pen to change the number on the note (e.g., 2 becomes 3)
      setCurrentStep(currentStep + 1);
      // 🔥 Add the scroll function here
      scrollToTop();
    }
  };

  // Function to move backward
  const handleBack = () => {
    // Only move backward if we're not already on the first step (1)
    if (currentStep > 1) {
      // Use the special pen to change the number on the note (e.g., 3 becomes 2)
      setCurrentStep(currentStep - 1);
      // 🔥 Add the scroll function here
      scrollToTop();
    }
  };

  const FormTitles = [
    "About You",
    "Contact Details",
    "Student Verification",
    "Secure Your Account",
  ];
  const FormSubitles = [
    "Let’s set up your profile so applying for hostels is quick and easy",
    "We’ll use this info to keep you updated and to reach your emergency contact if needed.",
    "Confirm your student status so we can validate your eligibility for hostels.",
    "Set a secure password to protect your hostel agreement and future access to your portal.",
  ];

  // 3. PASS PROPS TO STEPS
  const DisplayStep = () => {
    if (page === 0) {
      return <AboutYou formData={formData} handleChange={handleChange} />;
    } else if (page === 1) {
      return <ContactDetails formData={formData} handleChange={handleChange} />;
    } else if (page === 2) {
      return (
        <StudentVerification formData={formData} handleChange={handleChange} />
      );
    } else if (page === 3) {
      return <CreatePassword formData={formData} handleChange={handleChange} />;
    } else {
      return null;
    }
  };

  // console.log("Form Data:", formData);

  return (
    <div className="flex flex-col justify-center items-center  mx-auto max-w-md px-6 h-auto my-15">
      <div className="flex flex-col justify-center  w-full mb-6 items-center gap-4 ">
        <div className="flex flex-row justify-start w-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
            fill="var(--sidebar-accent-foreground)"
            disabled={page === 0}
            onClick={() => {
              if (page > 0) {
                setPage((currentPage) => currentPage - 1);
                handleBack();
              }
            }}
          >
            <path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
          </svg>
        </div>

        <div className="mx-auto w-full max-w-xl space-y-8 text-center">
          <Stepper value={currentStep}>
            {steps.map((step) => (
              <StepperItem key={step} step={step} className="not-last:flex-1">
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                {step < steps.length && <StepperSeparator />}
              </StepperItem>
            ))}
          </Stepper>
        </div>
      </div>
      <div className="form-container">
        <div className="header">
          <h1 className="text-2xl text-center font-semibold mb-2 ">
            {FormTitles[page]}
          </h1>
          <p className="text-sm/4 text-center text-muted-foreground">
            {FormSubitles[page]}
          </p>
        </div>
        <div className="body"> {DisplayStep()} </div>
        <div className="footer">
          <Button
            type="button"
            className="w-full h-12 text-md"
            disabled={page === FormTitles.length - 1}
            onClick={() => {
              setPage((currentPage) => currentPage + 1);
              handleNext();
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Form;
