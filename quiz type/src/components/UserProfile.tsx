import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import { FaUserCircle, FaEnvelope, FaLock, FaShoppingBag, FaCalendarAlt, FaEdit, FaSignOutAlt, FaSave, FaTimes, FaCamera, FaMoon, FaSun } from "react-icons/fa";
import "../style/Profile.css";

// 1. TIPOS LOCALES
type Usuario = {
    id: string;
    name: string;
    email: string;
    password?: string;
    avatar?: string;
    role?: string;
}

type Pedido = {
    id: string;
    userId: string;
    userName: string;
    items: string[];
    total: number;
    date: string;
}

type Props = {
    tituloPerfil?: string;
}

function UserProfile(props: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [user, setUser] = useState<Usuario | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [editName, setEditName] = useState<string>("");
  const [editEmail, setEditEmail] = useState<string>("");
  const [editPassword, setEditPassword] = useState<string>("");
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(localStorage.getItem("theme") === "dark");
  const navigate = useNavigate();

  const avatars = [
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=William",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Isabella"
  ];

  useEffect(function () {
    fetchData();
    if (isDarkMode) {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  }, [isDarkMode]);

  function toggleDarkMode() {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  }

  async function fetchData() {
    const activeSessions = await apiService.getSesionActual();
    if (activeSessions && activeSessions.length > 0) {
      const u = activeSessions[0];
      setUser(u);
      setEditName(u.name);
      setEditEmail(u.email);
      setEditPassword(u.password);

      const allPedidos = await apiService.getPedidos();
      const userPedidos = allPedidos.filter(p => p.userId === u.id);
      setPedidos(userPedidos);
    }
  }

  async function handleUpdate() {
    const tName = editName.trim();
    const tEmail = editEmail.trim();
    const tPass = editPassword.trim();

    if (!tName || !tEmail || !tPass) {
      Swal.fire("Error", "No puedes dejar campos vacíos", "warning");
      return;
    }

    // Password no longer restricted to only numbers.

    if (!user) return;
    const updatedData: Usuario = { ...user, name: tName, email: tEmail, password: tPass };

    await apiService.updateUsuario(user.id, updatedData);
    await apiService.updateSesion(user.id, updatedData);

    setUser(updatedData);
    setIsEditing(false);
    Swal.fire("Perfil Actualizado", "Tus datos han sido guardados", "success");
    window.dispatchEvent(new Event("cart-updated"));
  }

  async function changeAvatar(url: string) {
    if (!user) return;
    const updatedData: Usuario = { ...user, avatar: url };
    await apiService.updateUsuario(user.id, updatedData);
    await apiService.updateSesion(user.id, updatedData);
    setUser(updatedData);
  }

  async function handleLogout() {
    if (user && user.id) {
      await apiService.cerrarSesion(user.id);
    }
    navigate("/login");
  }

  if (!user) return <div className="profile-container"><p style={{ textAlign: 'center' }}>Cargando perfil...</p></div>;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            <img src={user.avatar || avatars[0]} alt="Avatar" className="profile-avatar" />
          </div>
          <h2 className="profile-name">{user.name}</h2>
          <span className="profile-role-tag">{user.role === "admin" || user.role === "superadmin" ? "Administrador VIP" : "Cliente Platino"}</span>
          <button onClick={toggleDarkMode} className="btn-admin" style={{ marginTop: '10px', backgroundColor: isDarkMode ? '#f1c40f' : '#2c3e50', color: '#fff' }}>
            {isDarkMode ? <><FaSun /> Modo Claro</> : <><FaMoon /> Modo Oscuro</>}
          </button>
        </div>

        <div className="profile-body">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "30px", textAlign: "center" }}>
            <div style={{ padding: "15px", border: "1px solid var(--border-color)", borderRadius: "12px" }}>
              <FaShoppingBag color="var(--primary-color)" />
              <p style={{ margin: 0, fontSize: "0.8rem", color: "#888" }}>Compras</p>
              <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.2rem" }}>{pedidos.length}</p>
            </div>
            <div style={{ padding: "15px", border: "1px solid var(--border-color)", borderRadius: "12px" }}>
              <FaCalendarAlt color="var(--accent-color)" />
              <p style={{ margin: 0, fontSize: "0.8rem", color: "#888" }}>Miembro</p>
              <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.1rem" }}>2026</p>
            </div>
          </div>

          {isEditing ? (
            <div className="edit-profile-form">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '15px' }}>
                {avatars.map(av => (
                  <img
                    key={av}
                    src={av}
                    onClick={() => changeAvatar(av)}
                    style={{ width: "45px", height: "45px", cursor: "pointer", border: user.avatar === av ? "3px solid var(--primary-color)" : "1.5px solid #ccc", borderRadius: "50%", padding: '2px' }}
                  />
                ))}
              </div>
              <div className="profile-info-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
                <span className="profile-info-label">O usa tu propia foto (URL):</span>
                <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                  <input 
                    className="admin-input" 
                    placeholder="https://ejemplo.com/mifoto.jpg" 
                    value={customAvatarUrl} 
                    onChange={(e) => setCustomAvatarUrl(e.target.value)} 
                    style={{ flex: 1 }}
                  />
                  <button onClick={() => { if(customAvatarUrl.trim()){ changeAvatar(customAvatarUrl.trim()); setCustomAvatarUrl(""); } }} className="btn-admin" style={{ padding: '5px 10px' }}>Aplicar</button>
                </div>
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">Nombre:</span>
                <input className="admin-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">Email:</span>
                <input className="admin-input" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
              </div>
              <div className="profile-info-row">
                <span className="profile-info-label">PIN Seguridad:</span>
                <input className="admin-input" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                <button onClick={handleUpdate} className="btn-admin btn-save" style={{ flex: 1 }}><FaSave /> Guardar</button>
                <button onClick={() => setIsEditing(false)} className="btn-admin btn-cancel" style={{ flex: 1 }}><FaTimes /> Cancelar</button>
              </div>
            </div>
          ) : (
            <>
              <div className="profile-info-row">
                <span className="profile-info-label"><FaEnvelope /> Email</span>
                <span className="profile-info-value">{user.email}</span>
              </div>
              <div className="profile-info-row" style={{ borderBottom: 'none' }}>
                <span className="profile-info-label"><FaLock /> Seguridad</span>
                <span className="profile-info-value">PIN Activo</span>
              </div>
            </>
          )}
        </div>

        {!isEditing && (
          <div className="profile-actions">
            <button onClick={() => setIsEditing(true)} className="btn-admin btn-edit"><FaEdit /> Editar Perfil</button>
            <button onClick={handleLogout} className="btn-admin btn-delete"><FaSignOutAlt /> Salir</button>
          </div>
        )}
      </div>

      <div style={{ marginTop: "30px" }}>
        <h3 className="admin-section-title">Historial de Compras</h3>
        {pedidos.length === 0 ? (
          <div className="admin-section" style={{ textAlign: 'center' }}>Aún no has realizado compras.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {pedidos.map(p => (
              <div key={p.id} className="admin-section" style={{ padding: '15px', marginBottom: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                  <strong style={{ color: 'var(--text-main)' }}>📅 {p.date.split('T')[0]}</strong>
                  <span style={{ color: "var(--accent-color)", fontWeight: "800" }}>₡{p.total}</span>
                </div>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>{p.items.join(", ")}</p>
              </div>
            )).reverse()}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserProfile;
