import "@/App.css";
import "@/styles/emergency.css";
import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "./components/ui/toaster";

// Pages
const Home = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const EmergencyHotline = lazy(() => import("./pages/EmergencyHotline"));
const ReportIncident = lazy(() => import("./pages/ReportIncident"));
const GeoTagCamera = lazy(() => import("./pages/GeoTagCamera"));
const TyphoonDashboard = lazy(() => import("./pages/TyphoonDashboard"));
const PioDuranMap = lazy(() => import("./pages/PioDuranMap"));
const DisasterGuidelines = lazy(() => import("./pages/DisasterGuidelines"));
const SupportResources = lazy(() => import("./pages/SupportResources"));
const EmergencyPlan = lazy(() => import("./pages/EmergencyPlan"));
const AIEmergencyAssistant = lazy(() => import("./pages/AIEmergencyAssistant"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Settings = lazy(() => import("./pages/Settings"));
const Help = lazy(() => import("./pages/Help"));

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/emergency-hotline" element={<EmergencyHotline />} />
              <Route path="/report-incident" element={<ReportIncident />} />
              <Route path="/geotag-camera" element={<GeoTagCamera />} />
              <Route path="/typhoon-dashboard" element={<TyphoonDashboard />} />
              <Route path="/map" element={<PioDuranMap />} />
              <Route path="/disaster-guidelines" element={<DisasterGuidelines />} />
              <Route path="/support-resources" element={<SupportResources />} />
              <Route path="/emergency-plan" element={<EmergencyPlan />} />
              <Route path="/ai-emergency-assistant" element={<AIEmergencyAssistant />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/help" element={<Help />} />
            </Routes>
          </Suspense>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
