// frontend/src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Navbar for public pages
import PublicNavbar from "./components/PublicNavbar";

// Guards
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";

// Dashboard layout + pages
import DashboardLayout from "./layout/DashboardLayout";
import Overview from "./pages/dash/Overview";
import Patients from "./pages/dash/Patients";
import Doctors from "./pages/dash/Doctors";
import Staff from "./pages/dash/Staff";
import Appointments from "./pages/dash/Appointments";
import AdminPanel from "./pages/dash/AdminPanel";
import PatientProgress from "./pages/dash/PatientProgress";

// ✅ Doctor dashboard chat inbox page (doctor-only)
import DoctorChat from "./pages/DoctorChat";

// Public chat pages/components
import ChatPage from "./pages/ChatPage";
import Chat from "./components/Chat";

function App({ mode, setMode }) {
  return (
    <Router>
      <Routes>
        {/* ---------------- PUBLIC ---------------- */}
        <Route
          path="/"
          element={
            <>
              <PublicNavbar mode={mode} setMode={setMode} />
              <Landing />
            </>
          }
        />

        <Route
          path="/login"
          element={
            <>
              <PublicNavbar mode={mode} setMode={setMode} />
              <Login />
            </>
          }
        />

        <Route
          path="/register"
          element={
            <>
              <PublicNavbar mode={mode} setMode={setMode} />
              <Register />
            </>
          }
        />

        {/* ✅ Public doctor selection page */}
        <Route
          path="/chat"
          element={
            <>
              <PublicNavbar mode={mode} setMode={setMode} />
              <ChatPage />
            </>
          }
        />

        {/* ✅ Public patient chat room (NO dashboard, NO ProtectedRoute) */}
        <Route
          path="/chat/doctor/:doctorId"
          element={
            <>
              <PublicNavbar mode={mode} setMode={setMode} />
              <Chat roomType="doctor" isPublic />
            </>
          }
        />

        {/* ---------------- DASHBOARD (PROTECTED) ---------------- */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout mode={mode} setMode={setMode} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="patients" element={<Patients />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="staff" element={<Staff />} />
          <Route path="appointments" element={<Appointments />} />

          {/* ✅ Doctor inbox inside dashboard */}
          <Route path="doctor-chat" element={<DoctorChat />} />

          <Route
            path="admin"
            element={
              <RoleRoute allow={["admin"]}>
                <AdminPanel />
              </RoleRoute>
            }
          />

          <Route path="patients/:id/progress" element={<PatientProgress />} />

          {/* Optional: dashboard-only chat routes for logged-in users */}
          <Route path="chat/doctor/:doctorId" element={<Chat roomType="doctor" />} />
          <Route path="chat/patient/:patientId" element={<Chat roomType="patient" />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
