import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import StepOneHostelInfo from "./StepOneHostelInfo";
import StepTwoCapacityPricing from "./StepTwoCapacityPricing";
import StepThreeFeatures from "./StepThreeFeatures";
import StepFourRulesTerms from "./StepFourRulesTerms";
import { ArrowLeft } from "lucide-react";

// Initial State for the new Hostel form
const initialHostelFormData = {
  // Step 1: Hostel Information
  hostelName: "",
  hostelAddress: "",
  targetUniversity: "", // Use Select Component later
  hostelGender: "Co-boarding", // Male / Female / Co-boarding

  // Step 2: Capacity & Pricing
  totalBedSpaces: 0,
  defaultMonthlyRent: 0,
  allowCustomPaymentTerms: false,

  // Step 3: Features & Management
  hostelImages: [], // Array of Data URLs/Files
  hostelFeatures: "",
  featureTags: [], // Multi-select later
  caretakerName: "",
  caretakerPhoneNumber: "",

  // Step 4: Rules, Terms & Verification
  hostelRules: "", // Bullet style input will be handled in the component
  termsAndConditions: "",
  proofOfOwnershipUrl: null, // Single file upload
};

export default function AddHostelForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialHostelFormData);
  const [page, setPage] = useState(0);

  const steps = [
    { label: "Hostel Info" },
    { label: "Pricing & Capacity" },
    { label: "Features" },
    { label: "Rules & Docs" },
  ];

  // Generic handler for most text/number inputs
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }, []);

  // Custom handler for Selects, Checkboxes (not event objects), or complex data
  const handleCustomChange = useCallback((name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const scrollToTop = () => window.scrollTo(0, 0);

  const handleNext = () => {
    if (page < steps.length - 1) {
      setPage((currentPage) => currentPage + 1);
      scrollToTop();
    }
  };

  const handleBack = () => {
    if (page === 0) {
      // Logic to go back to the previous tab (Manage Hostels) if the user clicks back from Step 1.
      // We navigate them to the 'manage' tab route.
      navigate("/landlord/hostels/manage");
    } else {
      setPage((currentPage) => currentPage - 1);
      scrollToTop();
    }
  };

  const handleSubmit = () => {
    console.log("Submitting New Hostel:", formData);
    // TODO: Send data to API
    alert(`Hostel '${formData.hostelName}' added successfully!`);
    navigate("/landlord/dashboard"); // Go back to dashboard after submission
  };

  const DisplayStep = () => {
    const stepProps = {
      formData,
      handleChange,
      handleCustomChange,
      // For any specific file/image uploads later, we can add a dedicated handler here
    };

    if (page === 0) {
      return <StepOneHostelInfo {...stepProps} />;
    } else if (page === 1) {
      return <StepTwoCapacityPricing {...stepProps} />;
    } else if (page === 2) {
      return <StepThreeFeatures {...stepProps} />;
    } else if (page === 3) {
      return <StepFourRulesTerms {...stepProps} />;
    }
    return null;
  };

  return (
    <div className="flex flex-col justify-center items-center mx-auto max-w-lg px-6 h-auto">
      {/* ✅ FIX 1: This is the correct conditional logic. 
        ✅ FIX 2: Change the onClick handler from handleBackClick to handleBack.
      */}
      {page > 0 && (
        <div className="flex flex-row justify-start w-full max-w-md mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack} // <-- CORRECTED FUNCTION NAME
            className="hover:bg-accent"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
      )}

      <div className="form-container w-full max-w-md">
        <div className="header mt-4">
          <h1 className="text-2xl text-center font-semibold mb-1">
            {steps[page].label}
          </h1>
          <p className="text-sm/4 text-center text-muted-foreground">
            {`Step ${page + 1} of ${steps.length}: Hostels`}
          </p>
        </div>

        <div className="mx-auto w-full max-w-xl space-y-8 text-center mt-6">
          {/* Stepper Component */}
          <Stepper value={page + 1}>
            {steps.map((step, index) => (
              <StepperItem
                key={index}
                step={index + 1}
                className="not-last:flex-1"
              >
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                {index < steps.length - 1 && <StepperSeparator />}
              </StepperItem>
            ))}
          </Stepper>
        </div>

        <div className="body mt-8 space-y-6">{DisplayStep()}</div>

        <div className="footer mt-10">
          <Button
            type="button"
            className="w-full h-12 text-md"
            onClick={page === steps.length - 1 ? handleSubmit : handleNext}
          >
            {page === steps.length - 1 ? "Complete Registration" : "Next Step"}
          </Button>
        </div>
      </div>
    </div>
  );
}
