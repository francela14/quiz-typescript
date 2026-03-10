import React from "react";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import AdminPage from "../pages/AdminPage"
import HomePage from "../pages/HomePages"
import LoginPage from "../pages/LoginPage"
import ProfilePage from "../pages/ProfilePage"
import RegisterPage from "../pages/RegisterPage"
import LandingPage from "../pages/LandingPage"
import CartPage from "../pages/CartPage"
import SuperAdminPage from "../pages/SuperAdminPage"

import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import apiService from "../services/apiService";
import { Navigate } from "react-router-dom";
// 1. TIPOS LOCALES
type Usuario = {
    id: string;
    name: string;
    role: string;
}

type ProtectedRouteProps = {
    children: React.ReactNode;
    allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles = [] }: ProtectedRouteProps) => {
    const [user, setUser] = useState<Usuario | null | undefined>(undefined);

    useEffect(() => {
        async function check() {
            const session = await apiService.getSesionActual();
            if (session && session.length > 0) {
                setUser(session[0]);
            } else {
                setUser(null);
            }
        }
        check();
    }, []);

    if (user === undefined) return null; // Cargando

    if (!user) return <Navigate to="/login" />;

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return <Navigate to="/home" />;
    }

    return children;
};

const Routing = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        
        {/* Rutas protegidas (Admin) */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={["admin", "superadmin"]}>
            <AdminPage />
          </ProtectedRoute>
        } />
        
        <Route path="/superadmin" element={
            <ProtectedRoute allowedRoles={["superadmin"]}>
              <SuperAdminPage />
            </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
};

export default Routing;

