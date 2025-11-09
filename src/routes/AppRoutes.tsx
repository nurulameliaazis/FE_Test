import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import Navbar from "../components/navbar";
import Dashboard from "../pages/dashboard";
import Laporan from "../pages/laporan";
import MasterGerbang from "../pages/master-gerbang";
import Login from "../pages/login";


const AppRoutes: React.FC = () => {
  const { token } = useAuth();

  return (
    <Router>
      {token ? (
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/laporan" element={<Laporan />} />
            <Route path="/master-gerbang" element={<MasterGerbang />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </>
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}
    </Router>
  );
  
};

export default AppRoutes;
