import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, createProduct, deleteProduct, updateProduct } from "../services/apiService";
import Swal from "sweetalert2";
import { FaEdit, FaTrash, FaPlus, FaSave, FaTimes, FaBoxOpen } from "react-icons/fa";
import "../style/Admin.css";

// 1. TIPOS LOCALES
type Producto = {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    stock: number;
}

type Props = {
    tituloAdmin?: string;
}

function AdminDashboard(props: Props) {
    const [products, setProducts] = useState<Producto[]>([]);
    const [name, setName] = useState<string>("");
    const [price, setPrice] = useState<string | number>("");
    const [category, setCategory] = useState<string>("Otros");
    const [stock, setStock] = useState<string | number>("");
    const [image, setImage] = useState<string>("");
    const [editId, setEditId] = useState<string | null>(null);

    const categories = ["Lácteos", "Bebidas", "Carnes", "Limpieza", "Otros"];

    async function loadData() {
        const data = await getProducts();
        setProducts(data);
    }

    useEffect(() => {
        loadData();
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        if (e) e.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName || !price) {
            Swal.fire("Campos inválidos", "El nombre no puede estar vacío y el precio es obligatorio", "warning");
            return;
        }

        const productData = {
            name: trimmedName,
            price: Number(price),
            category: category,
            stock: Number(stock) || 0,
            image: image.trim()
        };

        const latestProducts = await getProducts();
        const isDuplicate = latestProducts.some((p: Producto) =>
            p.name.trim().toLowerCase() === trimmedName.toLowerCase() && p.id !== editId
        );

        if (isDuplicate) {
            Swal.fire("Producto duplicado", `Ya existe un producto llamado "${trimmedName}" en el inventario.`, "error");
            return;
        }

        if (editId) {
            await updateProduct(editId, productData);
            Swal.fire("Actualizado", "Producto modificado correctamente", "success");
            setEditId(null);
        } else {
            const newProduct = {
                ...productData,
                id: String(Date.now()),
            };
            await createProduct(newProduct);
            Swal.fire("Creado", "Nuevo producto en inventario", "success");
        }

        setName("");
        setPrice("");
        setCategory("Otros");
        setStock("");
        setImage("");
        loadData();
    }

    function handleEdit(product: Producto) {
        setEditId(product.id);
        setName(product.name);
        setPrice(product.price);
        setCategory(product.category || "Otros");
        setStock(product.stock || 0);
        setImage(product.image || "");
    }

    function cancelEdit() {
        setEditId(null);
        setName("");
        setPrice("");
        setCategory("Otros");
        setStock("");
        setImage("");
    }

    async function handleDelete(id: string) {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "Esta acción no se puede deshacer",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            await deleteProduct(id);
            Swal.fire('Eliminado', 'El producto ha sido quitado', 'success');
            loadData();
        }
    }

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h2 className="admin-section-title" style={{ border: 'none', marginBottom: 0 }}>
                    <FaBoxOpen /> Gestión de Inventario
                </h2>
                <Link to="/home" className="btn-admin btn-cancel">Volver al inicio</Link>
            </header>

            <section className={`admin-section ${editId ? 'editing' : ''}`} style={editId ? { border: '1px solid #f39c12' } : {}}>
                <h3 className="admin-section-title">{editId ? "Editar Producto" : "Añadir Nuevo Producto"}</h3>
                <form onSubmit={handleSubmit} className="admin-form">
                    <input
                        type="text"
                        placeholder="Nombre del Producto"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="admin-input"
                        required
                    />
                    <input
                        type="number"
                        placeholder="Precio (₡)"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="admin-input"
                        style={{ maxWidth: '150px' }}
                        required
                    />
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="admin-select"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                    <input
                        type="number"
                        placeholder="Stock"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="admin-input"
                        style={{ maxWidth: '100px' }}
                        required
                    />
                    <input
                        type="text"
                        placeholder="URL de la Imagen"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        className="admin-input"
                        style={{ flex: '1 1 100%' }}
                    />
                    <button type="submit" className={`btn-admin ${editId ? 'btn-save' : 'btn-save'}`}>
                        {editId ? <><FaSave /> Guardar</> : <><FaPlus /> Publicar</>}
                    </button>
                    {editId && (
                        <button type="button" onClick={cancelEdit} className="btn-admin btn-cancel">
                            <FaTimes /> Cancelar
                        </button>
                    )}
                </form>
            </section>

            <section className="admin-section">
                <h3 className="admin-section-title">Productos en Mostrador</h3>
                {products.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>No hay productos registrados.</p>
                ) : (
                    <div className="admin-table-container">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Imagen</th>
                                    <th>Producto</th>
                                    <th>Precio</th>
                                    <th>Categoría</th>
                                    <th>Stock</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                                            ) : (
                                                <div style={{ width: '40px', height: '40px', backgroundColor: '#eee', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</div>
                                            )}
                                        </td>
                                        <td><strong>{product.name}</strong></td>
                                        <td style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>₡{product.price}</td>
                                        <td><span className="category-badge">{product.category || "Otros"}</span></td>
                                        <td><span className={`stock-badge ${product.stock <= 5 ? 'critical' : ''}`}>{product.stock} unid.</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '5px' }}>
                                                <button onClick={() => handleEdit(product)} className="btn-admin btn-edit">
                                                    <FaEdit />
                                                </button>
                                                <button onClick={() => handleDelete(product.id)} className="btn-admin btn-delete">
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default AdminDashboard;
