import { Routes, Route,} from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import GetApp from './pages/GetApp';


export default function App() {

  return (
    
    <>
    <Onboarding />
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/get-app" element={<GetApp />} />
      </Routes>
    </>
  );
}
