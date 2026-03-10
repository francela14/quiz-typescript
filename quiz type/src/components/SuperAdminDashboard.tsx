import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import { FaRocket, FaHome, FaSignOutAlt, FaUserPlus, FaExchangeAlt, FaTrash, FaShieldAlt, FaUserTie, FaUser } from "react-icons/fa";
import "../style/Admin.css";

// 1. TIPOS LOCALES
type Usuario = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
}

type Props = {
    panelPrincipal?: string;
}

function SuperAdminDashboard(props: Props) {
    const [users, setUsers] = useState<Usuario[]>([]);
    const [sessionUser, setSessionUser] = useState<Usuario | null>(null);
    const navigate = useNavigate();

    const [newName, setNewName] = useState<string>("");
    const [newEmail, setNewEmail] = useState<string>("");
    const [newPass, setNewPass] = useState<string>("");
    const [newRole, setNewRole] = useState<string>("cliente");

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        const allUsers = await apiService.getUsuarios();
        setUsers(allUsers);
        const session = await apiService.getSesionActual();
        if (session.length > 0) setSessionUser(session[0]);
    }

    async function handleLogout() {
        const result = await Swal.fire({
            title: '¿Cerrar sesión?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, salir',
            cancelButtonText: 'Cancelar'
        });
        if (result.isConfirmed) {
            const session = await apiService.getSesionActual();
            for (let s of session) await apiService.cerrarSesion(s.id);
            navigate("/login");
        }
    }

    async function handleCreateUser(e: React.FormEvent) {
        if (e) e.preventDefault();
        if (!newName.trim() || !newEmail.trim() || !newPass.trim()) {
            return Swal.fire("Error", "Todos los campos son obligatorios", "warning");
        }

        const newUser = {
            id: String(Date.now()),
            name: newName,
            email: newEmail,
            password: newPass,
            role: newRole
        };

        await apiService.postUsuarios(newUser);
        Swal.fire("Éxito", `Usuario ${newName} creado como ${newRole}`, "success");
        setNewName(""); setNewEmail(""); setNewPass("");
        loadData();
    }

    async function toggleRole(user: Usuario) {
        if (!sessionUser || user.id === sessionUser.id) return Swal.fire("Error", "No puedes cambiar tu propio rol", "error");

        const nextRole = user.role === "admin" ? "cliente" : "admin";
        const updatedUser = { ...user, role: nextRole };

        await apiService.updateUsuario(user.id, updatedUser);
        Swal.fire("Rol Actualizado", `${user.name} ahora es ${nextRole}`, "info");
        loadData();
    }

    async function handleDelete(u: Usuario) {
        if (!sessionUser || u.id === sessionUser.id) return Swal.fire("Error", "No puedes eliminarte a ti mismo", "error");
        if (u.role === "superadmin") return Swal.fire("Error", "No puedes eliminar a otro Super Admin", "error");

        const result = await Swal.fire({
            title: '¿Eliminar Usuario?',
            text: `¿Estás seguro de quitar a ${u.name}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            await apiService.deleteUsuario(u.id);
            Swal.fire("Eliminado", "El usuario ya no existe", "success");
            loadData();
        }
    }

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h2 className="admin-section-title" style={{ border: 'none', marginBottom: 0 }}>
                    <FaRocket /> Panel de Super Administración
                </h2>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button onClick={() => navigate("/home")} className="btn-admin btn-edit">
                        <FaHome /> Tienda
                    </button>
                    <button onClick={handleLogout} className="btn-admin btn-delete">
                        <FaSignOutAlt /> Salir
                    </button>
                </div>
            </header>

            <section className="admin-section">
                <h3 className="admin-section-title">Crear Nuevo Usuario</h3>
                <form onSubmit={handleCreateUser} className="admin-form">
                    <input required placeholder="Nombre" value={newName} onChange={e => setNewName(e.target.value)} className="admin-input" />
                    <input required type="email" placeholder="Email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="admin-input" />
                    <input required placeholder="Contraseña" value={newPass} onChange={e => setNewPass(e.target.value)} className="admin-input" />
                    <select value={newRole} onChange={e => setNewRole(e.target.value)} className="admin-select">
                        <option value="cliente">Cliente</option>
                        <option value="admin">Administrador</option>
                    </select>
                    <button type="submit" className="btn-admin btn-save"><FaUserPlus /> Agregar</button>
                </form>
            </section>

            <section className="admin-section">
                <h3 className="admin-section-title">Gestión de Usuarios</h3>
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.name} {u.id === sessionUser?.id && "<b>(Tú)</b>"}</td>
                                    <td>{u.email}</td>
                                    <td>
                                        <span className={`role-badge role-${u.role}`}>
                                            {u.role === "superadmin" ? <FaShieldAlt /> : u.role === "admin" ? <FaUserTie /> : <FaUser />}
                                            {u.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        {u.role !== "superadmin" && (
                                            <div style={{ display: "flex", gap: "5px" }}>
                                                <button onClick={() => toggleRole(u)} className="btn-admin btn-save" style={{ fontSize: '0.75rem' }}>
                                                    <FaExchangeAlt /> Rol
                                                </button>
                                                <button onClick={() => handleDelete(u)} className="btn-admin btn-delete" style={{ fontSize: '0.75rem' }}>
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default SuperAdminDashboard;
