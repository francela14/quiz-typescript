import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import { FaShoppingCart, FaGem, FaCog, FaUser, FaSignOutAlt, FaSignInAlt, FaUserPlus } from "react-icons/fa";
import logo from "../img/pngtree-supermarket-logo-vector-png-image_17472458.webp";
import "../style/Navbar.css";

// 1. DEFINICIÓN DE TIPOS
type Usuario = {
    id: string;
    name: string;
    role: string;
}

type Props = {
    labelUsuario?: string;
}

function Navbar(props: Props) {
    const [user, setUser] = useState<Usuario | null>(null);
    const [cartCount, setCartCount] = useState<number>(0);
    const navigate = useNavigate();
    const location = useLocation();

    async function updateNavbarData() {
        const session = await apiService.getSesionActual();
        if (session && session.length > 0) {
            setUser(session[0]);
        } else {
            setUser(null);
        }

        const cart = await apiService.getCarrito();
        setCartCount(cart.length);
    }

    useEffect(() => {
        updateNavbarData();

        window.addEventListener("cart-updated", updateNavbarData);
        return () => window.removeEventListener("cart-updated", updateNavbarData);
    }, [location.pathname]);

    async function handleLogout() {
        console.log("HandleLogout iniciado", user);
        if (user) {
            try {
                console.log("Cerrando sesión para ID:", user.id);
                await apiService.cerrarSesion(user.id);
                console.log("Sesión cerrada en el servidor");
                setUser(null);
                navigate("/login");
            } catch (error) {
                console.error("Error en handleLogout:", error);
            }
        } else {
            console.warn("No hay usuario para cerrar sesión");
        }
    }

    return (
        <nav className="navbar">
            <div className="nav-links">
                <Link to="/" className="navbar-brand">
                    <img src={logo} alt="Nasling Market" className="navbar-logo" />
                    Nasling Market
                </Link>
                <Link to="/home" className="nav-link">Tienda</Link>
                {user && user.role === "superadmin" && (
                    <Link to="/superadmin" className="nav-link nav-link-super"><FaGem /> Super Panel</Link>
                )}
                {user && (user.role === "admin" || user.role === "superadmin") && (
                    <Link to="/admin" className="nav-link"><FaCog /> Panel Admin</Link>
                )}
            </div>

            <div className="nav-links">
                <Link to="/cart" className="nav-link nav-cart">
                    <FaShoppingCart /> <span className="cart-badge">{cartCount}</span>
                </Link>

                {user ? (
                    <div className="nav-user-info">
                        <span>Hola, <b>{user.name}</b></span>
                        <Link to="/profile" className="nav-link"><FaUser /> Perfil</Link>
                        <button onClick={handleLogout} className="btn-logout">
                            <FaSignOutAlt /> Salir
                        </button>
                    </div>
                ) : (
                    <div className="nav-auth-links">
                        <Link to="/login" className="nav-link"><FaSignInAlt /> Ingresar</Link>
                        <Link to="/register" className="nav-link btn-register"><FaUserPlus /> Registrarse</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
