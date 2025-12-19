import React, { useState, useCallback } from "react";
import StepOnePersonal from "./StepOnePersonal";
import StepTwoPayment from "./StepTwoPayment";
import StepThreeSecurity from "./StepThreeSecurity";
import { Button } from "@/components/ui/button";
import ConfirmationModalComponent from "@/components/ConfirmationModalComponent";
import { useNavigate } from "react-router-dom";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@/components/ui/stepper";

const LandlordOnboardingForm = () => {
  const [page, setPage] = useState(0);
  const steps = [1, 2, 3]; // 3 steps for Landlord
  const [currentStep, setCurrentStep] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. CENTRALIZED STATE
  const [formData, setFormData] = useState({
    // Step 1: Personal Details
    profilePicUrl: null,
    fullName: "",
    email: "",
    phoneNumber: "",
    nrcNumber: "",

    // Step 2: Payment Details (Global)
    paymentType: "bank", // 'bank' or 'mobile-money'
    bankName: "",
    accountHolderName: "",
    bankAccountNumber: "",
    mobileNetwork: "",
    mobileMoneyNumber: "",
    mobileAccountName: "", // Optional

    // Step 3: Security & Signature
    signature: null,
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();

  // 2. GENERIC CHANGE HANDLERS (using useCallback)
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  // Custom handler for Select/Radio (value change, not event object)
  const handleCustomChange = useCallback((name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  // Function to move forward
  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      setPage((currentPage) => currentPage + 1);
      scrollToTop();
    }
  };

  const handleBack = () => {
    if (page === 0) {
      // Go back to user type selection
      navigate("/user-type");
    } else {
      setPage((currentPage) => currentPage - 1);
      setCurrentStep((current) => current - 1);
      scrollToTop();
    }
  };

  const handleSubmit = () => {
    // API Submission Logic here...
    console.log("Submitting final Landlord form data:", formData);
    alert("Landlord Onboarding Complete! Redirecting to Dashboard.");
    setIsModalOpen(false);
    // 2. Add the final redirection logic here
    // Instead of an alert, navigate to the specific landlord dashboard route.
    // Assuming your landlord dashboard route is '/landlord/dashboard'
    navigate("/landlord/dashboard");
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    // Return them to the last page (Step 3) for edits
    setPage(steps.length - 1);
    setCurrentStep(steps.length);
  };

  // OnboardingForLandlordsForm.jsx
  // ...
  // Make sure handleSignatureSave is wrapped in useCallback
  const handleSignatureSave = useCallback(
    (rawSignatureData) => {
      // Line 67 is likely here, updating state:
      setFormData((prev) => ({
        ...prev,
        signature: rawSignatureData,
      }));
      // Crucially, if you are also changing the step here, that also causes a re-render.
    },
    [setFormData]
  ); // Dependencies should only include stable functions/props.
  // ...

  const FormTitles = [
    "About the Landlord",
    "Global Payment Details",
    "Security & Signature",
  ];
  const FormSubtitles = [
    "Enter your personal details for identity verification and account setup.",
    "Define how you want to receive payments globally across all your hostels.",
    "Secure your account and upload your legal signature for contract generation.",
  ];

  const DisplayStep = () => {
    const stepProps = {
      formData,
      handleChange,
      // ✅ ADD THE MISSING CUSTOM HANDLER HERE
      handleCustomChange: handleCustomChange,
      handleSignatureSave: handleSignatureSave,
    };

    if (page === 0) {
      return <StepOnePersonal {...stepProps} />;
    } else if (page === 1) {
      return <StepTwoPayment {...stepProps} />;
    } else if (page === 2) {
      return <StepThreeSecurity {...stepProps} />;
    } else {
      return null;
    }
  };

  return (
    <div className="flex flex-col justify-center items-center mx-auto max-w-md px-6 h-auto my-15">
      <div className="flex flex-col justify-center w-full mb-6 items-center gap-4">
        <div className="flex flex-row justify-start w-full">
          {/* Back Button */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="24px"
            viewBox="0 -960 960 960"
            width="24px"
            fill="var(--sidebar-accent-foreground)"
            className="cursor-pointer"
            onClick={handleBack}
          >
            <path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" />
          </svg>
        </div>

        <div className="mx-auto w-full max-w-xl space-y-8 text-center">
          {/* Stepper Component */}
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

      <div className="form-container w-full">
        <div className="header">
          {/* Dynamic Header */}
          <h1 className="text-2xl text-center font-semibold mb-2">
            {FormTitles[page]}
          </h1>
          <p className="text-sm/4 text-center text-muted-foreground">
            {FormSubtitles[page]}
          </p>
        </div>

        {/* Step Body */}
        <div className="body mt-8">{DisplayStep()}</div>

        {/* Footer Button */}
        <div className="footer mt-10">
          <Button
            type="button"
            className="w-full h-12 text-md"
            onClick={() => {
              if (page === FormTitles.length - 1) {
                // Last page: Open modal
                setIsModalOpen(true);
              } else {
                // ✅ FIX: Only call handleNext(), which updates both page and currentStep once.
                handleNext();
              }
            }}
          >
            {page === FormTitles.length - 1 ? "Confirm & Submit" : "Next"}
          </Button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModalComponent
        isOpen={isModalOpen}
        data={formData}
        onClose={handleModalClose}
        onConfirm={handleSubmit}
        role="landlord"
        handleChange={handleChange} // <-- Existing standard handler
      />
    </div>
  );
};

export default LandlordOnboardingForm;
