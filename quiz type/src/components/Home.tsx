import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, agregarAlCarrito, updateProduct, getCarrito } from "../services/apiService";
import Swal from "sweetalert2";
import { FaShoppingCart, FaAppleAlt, FaGlassWhiskey, FaCheese, FaDrumstickBite, FaBroom, FaBox } from "react-icons/fa";
import "../style/Home.css";

// 1. TIPOS LOCALES
type Producto = {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    stock: number;
}

type CarritoItem = {
    id: string;
    productId: string;
    name: string;
    price: number;
    date: string;
}

type Props = {
    bienvenida?: string;
}

function Home(props: Props) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");

  async function cargar() {
    const data = await getProducts();
    setProductos(data);
  }

  useEffect(function () {
    cargar();
  }, []);

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: React.ReactElement } = {
      "Bebidas": <FaGlassWhiskey size={40} color="#3498db" />,
      "Lácteos": <FaCheese size={40} color="#f39c12" />,
      "Carnes": <FaDrumstickBite size={40} color="#c0392b" />,
      "Limpieza": <FaBroom size={40} color="#27ae60" />,
      "Otros": <FaBox size={40} color="#7f8c8d" />,
    };
    return icons[category] || <FaAppleAlt size={40} color="#2ecc71" />;
  };

  const categories = ["Todas", "Lácteos", "Bebidas", "Carnes", "Limpieza", "Otros"];

  const filteredProducts = productos.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todas" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  async function handleAdd(p: Producto) {
    if (p.stock <= 0) {
      Swal.fire("Agotado", "Este producto no tiene existencias disponibles", "error");
      return;
    }

    // 1. Verificar si ya está en el carrito
    const cart = await getCarrito();
    const alreadyInCart = cart.some((item: CarritoItem) => item.productId === p.id);

    if (alreadyInCart) {
      Swal.fire("Ya en el carrito", "Este producto ya ha sido agregado a tu pedido", "info");
      return;
    }

    // 2. Agregar al carrito
    await agregarAlCarrito({
      productId: p.id,
      name: p.name,
      price: p.price,
      date: new Date().toISOString()
    });

    // 2. Restar stock en la base de datos
    const updatedProduct = { ...p, stock: p.stock - 1 };
    await updateProduct(p.id, updatedProduct);

    // 3. Feedback y recarga
    Swal.fire({
      title: "¡Agregado!",
      text: `${p.name} está en tu carrito`,
      icon: "success",
      timer: 1500,
      showConfirmButton: false
    });

    cargar(); // Recargar productos para ver el nuevo stock
    window.dispatchEvent(new Event("cart-updated"));
  }

  return (
    <div className="home-container">
      <h1 className="home-title"><FaAppleAlt /> Nuestros Productos</h1>

      <div className="home-controls">
        <input
          type="text"
          placeholder="Buscar producto..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-select"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="product-grid">
        {filteredProducts.map(function (p) {
          return (
            <div key={p.id} className="product-card">
              <div className="product-image-container">
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.name}
                    className="product-image"
                    loading="lazy"
                    crossOrigin="anonymous"
                  />
                )}
                <div className="product-icon-fallback">{getCategoryIcon(p.category)}</div>
              </div>
              <div className="product-info">
                <h3 className="product-name">{p.name}</h3>
                <p className="product-price">₡{p.price}</p>
                <div className="product-meta">
                  <span className="product-category-tag">{p.category || "General"}</span>
                  <span className={`product-stock-tag ${p.stock <= 5 ? 'low-stock' : ''}`}>
                    {p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleAdd(p)}
                className="btn-add-cart"
                disabled={p.stock <= 0}
              >
                {p.stock > 0 ? <><FaShoppingCart /> Agregar</> : 'No disponible'}
              </button>
            </div>
          );
        })}
      </div>
      {filteredProducts.length === 0 && <p className="no-results">No se encontraron productos.</p>}
    </div>
  );
}

export default Home;
