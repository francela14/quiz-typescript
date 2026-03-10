import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import logo from "../img/pngtree-supermarket-logo-vector-png-image_17472458.webp";
import "../style/Auth.css";

// 1. TIPOS DEFINIDOS LOCALMENTE
type Usuario = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
}

type Props = {
    nombreMercado?: string;
}

function LoginForm(props: Props) {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    if (e) e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    const users = await apiService.getUsuarios();

    const user = users.find((u: Usuario) => {
      const dbEmail = (u.email || "").trim().toLowerCase();
      const dbPass = (u.password || "").toString().trim();

      if (!dbEmail || !dbPass) return false;

      const fbEmail = (trimmedEmail || "").toLowerCase();
      const fbPass = trimmedPassword.toString();

      return dbEmail === fbEmail && dbPass === fbPass;
    });

    if (user) {
      const sessionData = await apiService.getSesionActual();
      if (Array.isArray(sessionData) && sessionData.length > 0) {
        for (let prev of sessionData) {
          await apiService.cerrarSesion(prev.id);
        }
      }

      await apiService.crearSesion(user);

      if (user.role === "superadmin") {
        navigate("/superadmin");
      } else if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error de acceso',
        text: 'Credenciales incorrectas'
      });
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo-container">
          <img src={logo} alt="Nasling Market" className="auth-logo" />
        </div>
        <h2 className="auth-title">{props.nombreMercado || "Bienvenido a Nasling"}</h2>
        <form onSubmit={handleLogin} className="auth-form">
          <div className="auth-input-group">
            <label className="auth-label">Correo Electrónico</label>
            <input
              type="email"
              placeholder="nombre@ejemplo.com"
              className="auth-input"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="auth-input-group">
            <label className="auth-label">Contraseña</label>
            <input
              type="password"
              placeholder="Tu contraseña"
              className="auth-input"
              autoComplete="off"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-auth-submit">Ingresar al Mercado</button>
        </form>
        <div className="auth-footer">
          ¿No tienes cuenta? <Link to="/register" className="auth-link">Regístrate aquí</Link>
        </div>
      </div>
    </div>
  );
}

export default LoginForm;
