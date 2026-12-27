import { Route, Routes } from "react-router";
import Layout from "./layout/Layout";
import HomePage from "./pages/HomePage";
import OurVehicles from "./pages/OurVehicles";
import OurDrivers from "./pages/OurDrivers";
import SecurityServices from "./pages/SecurityServices";
import AirportTransportation from "./pages/AirportTransportation";
import ExecutiveBusinessTravel from "./pages/ExecutiveBusinessTravel";
import HourlyChauffeurServices from "./pages/HourlyChauffeurServices";
import PersonalizedServices from "./pages/PersonalizedServices";
import Accessibility from "./pages/Accessibility";
import BookingAndPayment from "./pages/BookingAndPayment";
import RideRequestForm from "./pages/RideRequestForm";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Login from "./auth/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ViewRidesByPhone from "./pages/ViewRidesByPhone";
import SaveCard from "./pages/SaveCard";
import { QuotePreview } from "./pages/MessageOutbox";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/airport-transportation" element={<AirportTransportation />} />
        <Route path="/executive-business-travel" element={<ExecutiveBusinessTravel />} />
        <Route path="/hourly-chauffeur-services" element={<HourlyChauffeurServices />} />
        <Route path="/personalized-services" element={<PersonalizedServices />} />
        <Route path="/accessibility" element={<Accessibility />} />
        <Route path="/our-vehicles" element={<OurVehicles />} />
        <Route path="/our-drivers" element={<OurDrivers />} />
        <Route path="/security-services" element={<SecurityServices />} />
        <Route path="/booking-and-payment" element={<BookingAndPayment />} />
        <Route path="/request-ride" element={<RideRequestForm />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/view-rides" element={<ViewRidesByPhone />} />
        <Route path="/save-card/:token" element={<SaveCard />} />
        <Route path="/save-card" element={<QuotePreview />} />
        <Route path="/login" element={<Login />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>
  );
}
