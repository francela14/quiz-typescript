import { useEffect, useState } from "react";
import apiService from "../services/apiService";
import Swal from "sweetalert2";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaTrashAlt, FaArrowLeft, FaReceipt, FaCreditCard } from "react-icons/fa";
import "../style/Cart.css";

// 1. TIPOS LOCALES
type CarritoItem = {
    id: string;
    productId: string;
    name: string;
    price: number;
    date: string;
}

type Usuario = {
    id: string;
    name: string;
    email: string;
    role: string;
}

type Producto = {
    id: string;
    name: string;
    price: number;
    stock: number;
}

type Props = {
    mensajeCarrito?: string;
}

function Cart(props: Props) {
    const [cartItems, setCartItems] = useState<CarritoItem[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [user, setUser] = useState<Usuario | null>(null);
    const navigate = useNavigate();

    async function loadCart() {
        const data = await apiService.getCarrito();
        setCartItems(data);
        const sum = data.reduce((acc: number, item: CarritoItem) => acc + item.price, 0);
        setTotal(sum);
    }

    async function fetchSession() {
        const activeSessions = await apiService.getSesionActual();
        if (activeSessions && activeSessions.length > 0) {
            setUser(activeSessions[0]);
        }
    }

    useEffect(() => {
        loadStatus();
    }, []);

    async function loadStatus() {
        await fetchSession();
        await loadCart();
    }

    async function handleRemove(id: string) {
        // 1. Encontrar el item en el carrito para obtener su productId
        const itemToRemove = cartItems.find(item => item.id === id);
        if (itemToRemove && itemToRemove.productId) {
            // 2. Obtener lista de productos actual
            const products = await apiService.getProducts();
            const originalProduct = products.find((p: Producto) => p.id === itemToRemove.productId);

            if (originalProduct) {
                // 3. Devolver 1 unidad al stock
                const updatedProduct = { ...originalProduct, stock: originalProduct.stock + 1 };
                await apiService.updateProduct(originalProduct.id, updatedProduct);
            }
        }

        // 4. Eliminar del carrito
        await apiService.eliminarDelCarrito(id);
        loadCart();
        window.dispatchEvent(new Event("cart-updated"));
    }

    async function handleCheckout() {
        if (cartItems.length === 0) return;
        if (!user) {
            Swal.fire("Inicia sesión", "Debes estar logueado para finalizar la compra", "warning");
            navigate("/login");
            return;
        }

        const nuevoPedido = {
            id: String(Date.now()),
            userId: user.id,
            userName: user.name,
            date: new Date().toISOString(),
            items: cartItems.map(i => i.name),
            total: total
        };

        await apiService.postPedido(nuevoPedido);
        await apiService.limpiarCarrito();

        Swal.fire({
            title: "¡Compra de Éxito!",
            text: "Tu pedido ha sido procesado correctamente.",
            icon: "success",
            confirmButtonText: "Ver mis pedidos"
        }).then(() => {
            navigate("/profile");
        });

        loadCart();
        window.dispatchEvent(new Event("cart-updated"));
    }

    return (
        <div className="cart-container">
            <Link to="/home" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '20px', color: 'var(--text-muted)' }}>
                <FaArrowLeft /> Seguir Comprando
            </Link>

            <h2 className="cart-title"><FaShoppingCart /> Tu Carrito</h2>

            {cartItems.length === 0 ? (
                <div className="empty-cart-msg">
                    <p style={{ fontSize: "1.5rem", marginBottom: '15px' }}>Tu carrito está vacío</p>
                    <Link to="/home" className="btn-add-cart" style={{ textDecoration: 'none', maxWidth: '200px', margin: '0 auto' }}>Ir al Pasillo</Link>
                </div>
            ) : (
                <div className="cart-grid">
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item">
                                <div className="cart-item-info">
                                    <h4 className="cart-item-name">{item.name}</h4>
                                    <span className="cart-item-price">₡{item.price}</span>
                                </div>
                                <button
                                    onClick={() => handleRemove(item.id)}
                                    className="btn-remove-item"
                                    title="Eliminar producto"
                                >
                                    <FaTrashAlt />
                                </button>
                            </div>
                        ))}
                    </div>

                    <aside className="cart-summary">
                        <h3 className="summary-title"><FaReceipt /> Resumen de Compra</h3>
                        <div className="summary-row">
                            <span>Productos ({cartItems.length})</span>
                            <span>₡{total}</span>
                        </div>
                        <div className="summary-row">
                            <span>Envío</span>
                            <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>GRATIS</span>
                        </div>
                        <div className="summary-total">
                            <span>Total</span>
                            <span>₡{total}</span>
                        </div>
                        <button
                            onClick={handleCheckout}
                            className="btn-checkout"
                        >
                            <FaCreditCard style={{ marginRight: '8px' }} /> Finalizar Compra
                        </button>
                    </aside>
                </div>
            )}
        </div>
    );
}

export default Cart;
