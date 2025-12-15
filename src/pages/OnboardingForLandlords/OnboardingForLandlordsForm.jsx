import React, { useState, useCallback } from "react"; // IMPORT useCallback
import AboutYou from "./AboutYou";
import HostelInformation from "./HostelInformation";
import ManagementVerification from "./ManagementVerification"; // 🔑 NEW/RENAMED IMPORT
import SecureAccount from "./SecureAccount"; // 🔑 NEW/RENAMED IMPORT
import { Button } from "../../components/ui/button";
import ConfirmationModalComponent from "../../components/ConfirmationModalComponent";
import { useNavigate } from "react-router-dom";
// ... other imports
// ... existing imports ...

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
  // 🆕 Add state to control modal visibility
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. CENTRALIZED STATE
  const [formData, setFormData] = useState({
    profilePic: null,
    fullName: "",
    phoneNumber: "",
    email: "",
    nrcNumber: "",
    hostelName: "",
    hostelAddress: "",
    hostelImages: [],
    hostelFeatures: "",
    hostelFeatureTags: [],
    hostelGender: "",
    hostelPrice: "",
    caretakerName: "",
    caretakerPhoneNumber: "",
    proofOfOwnership: [],
    hostelRules: "",
    hostelTermsAndConditions: "",
    landlordPassword: "",
    landlordConfirmPassword: "",
    landlordSignature: null,
    // Add all other field names here
  });

  const navigate = useNavigate();

  // 2. GENERIC TEXT CHANGE HANDLER
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  // 🔑 Rename or create a new generic handler for array-based components
  const handleArrayChange = useCallback((name, newArray) => {
    setFormData((prev) => ({
      ...prev,
      // The name (e.g., 'hostelFeatureTags') maps to the field
      [name]: newArray,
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

  const handleBack = () => {
    // 🔑 Check if we are on the very first page (page 0)
    if (page === 0) {
      // External Navigation: Go back to user type selection
      navigate("/user-type");
    } else {
      // Internal Navigation: Move one step back within the form
      setPage((currentPage) => currentPage - 1);
      setCurrentStep((current) => current - 1);
      scrollToTop();
    }
  };

  // 🆕 Function to run when user clicks 'Confirm & Submit' in the modal
  const handleSubmit = () => {
    // ⚠️ PLACEHOLDER: This is where you will implement your final API submission logic.
    console.log("Submitting final form data:", formData);

    // Simulate submission success and close the modal
    alert("Tenant Onboarding Complete! Data submitted.");
    setIsModalOpen(false);
    // You might also redirect the user or reset the form here.

    navigate("/landlord/dashboard"); // Redirect to the new dashboard page
  };

  // 🆕 Function to run when user clicks 'Cancel / Edit' in the modal
  const handleModalClose = () => {
    setIsModalOpen(false);
    // Since we are on the final page (page 3), they can use the back arrow or stepper to edit.
    // If you wanted to force them back to the very first page, you would uncomment these lines:
    // setPage(0);
    // setCurrentStep(1);
  };

  const FormTitles = [
    "About You",
    "Hostel Information",
    "Management & Verification",
    "Secure Your Account",
  ];
  const FormSubitles = [
    "Let’s set up your landlord profile so your hostel listings are verified and trusted.",
    "Tell us about your hostel so we can generate accurate listings and contracts.",
    "Provide proof and management details to verify your hostel and keep communication smooth.",
    "Create a secure login so you can manage tenants, contracts, and hostel data safely.",
  ];

  const DisplayStep = () => {
    if (page === 0) {
      return <AboutYou formData={formData} handleChange={handleChange} />;
    } else if (page === 1) {
      return (
        <HostelInformation
          formData={formData}
          handleChange={handleChange}
          handleArrayChange={handleArrayChange}
        />
      );
    } else if (page === 2) {
      return (
        // 🔑 Use the correct component name for Step 3
        <ManagementVerification
          formData={formData}
          handleChange={handleChange}
          handleArrayChange={handleArrayChange}
        />
      );
    } else if (page === 3) {
      return (
        // 🔑 Use the correct component name for Step 4
        <SecureAccount formData={formData} handleChange={handleChange} />
      );
    } else {
      return null;
    }
  };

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
            // 🔑 ADD THIS FOR CLICKABILITY INDICATION
            className="cursor-pointer"
            // ⚠️ REMOVE disabled={page === 0}
            onClick={handleBack} // 🔑 SIMPLIFY: Just call the master handler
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
            className="w-full h-12 text-md" // REMOVE the `disabled` prop related to the last page
            onClick={() => {
              if (page === FormTitles.length - 1) {
                // 🆕 If it's the last page, open the modal instead
                setIsModalOpen(true);
              } else {
                // Otherwise, move to the next page as usual
                setPage((currentPage) => currentPage + 1);
                handleNext();
              }
            }}
          >
            {/* 🆕 Change the button text on the last page */}
            {page === FormTitles.length - 1 ? "Confirm & Submit" : "Next"}{" "}
          </Button>
        </div>
      </div>
      {/* 🆕 Render the Confirmation Modal */}{" "}
      <ConfirmationModalComponent
        isOpen={isModalOpen}
        data={formData}
        handleChange={handleChange}
        onClose={handleModalClose}
        onConfirm={handleSubmit}
        role="landlord" // 🔑 ADDED: Essential prop for reusability
      />
    </div>
  );
};

export default Form;
