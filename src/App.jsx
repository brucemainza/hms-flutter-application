import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 👇 temporarily make this your default route while working on it */}
        <Route path="/" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
