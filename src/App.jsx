// App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import DashboardLayout from "./components/DashboardLayout";
import './App.css';
import RFIDScanningPage from './components/scanning/RFIDScanningPage';


function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/admin/*" element={<DashboardLayout userRole="admin" />} />
      <Route path="/discipline_teacher/*" element={<DashboardLayout userRole="discipline_teacher" />} />
      <Route path="/homeroom_teacher/*" element={<DashboardLayout userRole="homeroom_teacher" />} />
      <Route path="/duty_teacher/*" element={<DashboardLayout userRole="duty_teacher" />} />
      <Route path="/student/*" element={<DashboardLayout userRole="student" />} />
      {/* Redirect any unknown routes to login */}
      <Route path="/scanning/*" element={<RFIDScanningPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;