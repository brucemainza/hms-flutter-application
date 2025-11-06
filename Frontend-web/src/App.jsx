import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import SelectUserType from "./pages/SelectUserType";

export default function App() {
  return (
    <>
      <Routes>
        {/* 👇 temporarily make this your default route while working on it */}
        <Route path="/Onboarding" element={<Onboarding />} />
        {/* later you can change this back to Login or Home */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<SelectUserType />} />
      </Routes>
    </>
  );
}
yjjhvjhvjhbjk;
