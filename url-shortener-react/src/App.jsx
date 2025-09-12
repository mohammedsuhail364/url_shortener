import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import About from "./components/About";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Register from "./components/Register";
import { Toaster } from "react-hot-toast";
import Login from "./components/Login";
import DashboardLayout from "./components/Dashboards/DashboardLayout";
import ShortenUrlPage from "./components/ShortenUrlPage";
import ErrorPage from "./components/ErrorPage";
const App = () => {
  return (
      <BrowserRouter>
        <Navbar />
        <Toaster position="bottom-center" />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<DashboardLayout />} />
          <Route path="/error" element={<ErrorPage message="ERROR" />} />
          <Route path="/s/:url" element={<ShortenUrlPage />} />
          <Route path="*" element={<ErrorPage message="We cant seem to find the page you're looking for" />} />

        </Routes>
        <Footer />
      </BrowserRouter>
  );
};

export default App;
