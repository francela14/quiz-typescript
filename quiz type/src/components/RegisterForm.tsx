import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import logo from "../img/pngtree-supermarket-logo-vector-png-image_17472458.webp";
import "../style/Auth.css";

// 1. TIPOS DEFINIDOS LOCALMENTE (Estilo principiante)
type Usuario = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
}

type Props = {
    nombrePagina?: string;
}

// 3. COMPONENTE TIPADO
function RegisterForm(props: Props) {
  
  // 4. ESTADOS CON FILTRO
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  
  const navigate = useNavigate();

  // 5. FUNCIÓN CON LOGICA TIPADA
  async function handleRegister(e: React.FormEvent) {
    if (e) e.preventDefault();
    
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPassword) {
      Swal.fire("Error", "Todos los campos son obligatorios", "warning");
      return;
    }

    // 6. CREACIÓN DE OBJETO VALIDADO (Igual a tu ejemplo)
    const newUser: Usuario = {
      id: String(Date.now()),
      name: trimmedName,
      email: trimmedEmail,
      password: trimmedPassword,
      role: "cliente"
    };

    const users = await apiService.getUsuarios();
    const exists = users.find((u: any) => (u.email || "").trim().toLowerCase() === trimmedEmail);
    if (exists) {
      Swal.fire("Error", "Este correo ya está registrado.", "warning");
      return;
    }

    await apiService.postUsuarios(newUser);
    await Swal.fire({
      icon: "success",
      title: "¡Registro exitoso!",
      html: `Cuenta creada para: ${trimmedEmail}`
    });

    navigate("/login");
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo-container">
          <img src={logo} alt="Nasling Market" className="auth-logo" />
        </div>
        <h2 className="auth-title">{props.nombrePagina || "Crear Cuenta"}</h2>
        
        <form onSubmit={handleRegister} className="auth-form">
          <div className="auth-input-group">
            <label className="auth-label">Nombre Completo</label>
            <input
              placeholder="Ej: Juan Pérez"
              className="auth-input"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          
          <div className="auth-input-group">
            <label className="auth-label">Correo Electrónico</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              className="auth-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-input-group">
            <label className="auth-label">Contraseña</label>
            <input
              type="password"
              placeholder="Mínimo 3 caracteres"
              className="auth-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="btn-auth-submit">Registrarse Ahora</button>
        </form>
        <div className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login" className="auth-link">Inicia sesión</Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterForm;

