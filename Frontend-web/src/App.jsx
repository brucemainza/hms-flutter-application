import { Routes, Route,} from 'react-router-dom';
import Login from './pages/Login';
import GetApp from './pages/GetApp';
import Onboarding from './pages/Onboarding';

export default function App() {

  return (
    <>
      <Routes>
        <Route path="/login" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/get-app" element={<GetApp />} />
      </Routes>
    </>
  );
}
