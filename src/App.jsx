import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import OnboardingUserType from "./pages/OnboardingUserType";
import OnboardingForTenantsForm from "./pages/OnboardingForTenants/OnboardingForTenantsForm";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 👇 temporarily make this your default route while working on it */}
        <Route path="/Login" element={<Login />} />
        <Route path="/Onboarding" element={<Onboarding />} />
        <Route path="/OnboardingUserType" element={<OnboardingUserType />} />
        <Route path="/" element={<OnboardingForTenantsForm />} />
      </Routes>
    </BrowserRouter>
  );
}
