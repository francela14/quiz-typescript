// --- DEFINICIÓN DE TIPOS ---

export type Usuario = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
    avatar?: string;
}

export type Producto = {
    id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    stock: number;
}

export type Pedido = {
    id: string;
    userId: string;
    userName: string;
    items: string[];
    total: number;
    date: string;
}

export type CarritoItem = {
    id: string; 
    productId: string;
    name: string;
    price: number;
    date: string;
}

export type BasicProps = {
    titulo?: string;
    children?: React.ReactNode;
}

const BASE_URL = "http://localhost:3005";

// --- PRODUCTOS ---
export async function getProducts(): Promise<Producto[]> {
    try {
        const res = await fetch(`${BASE_URL}/productos`);
        return await res.json();
    } catch (error) {
        console.error("Error al obtener productos", error);
        return [];
    }
}

export async function createProduct(product: Partial<Producto>): Promise<Producto> {
    try {
        const res = await fetch(`${BASE_URL}/productos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al crear producto", error);
        throw error;
    }
}

export async function updateProduct(id: string, product: Partial<Producto>): Promise<Producto> {
    try {
        const res = await fetch(`${BASE_URL}/productos/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al actualizar producto", error);
        throw error;
    }
}

export async function deleteProduct(id: string): Promise<void> {
    try {
        await fetch(`${BASE_URL}/productos/${id}`, { method: "DELETE" });
    } catch (error) { console.error("Error al eliminar producto", error); }
}

// --- USUARIOS ---
export async function getUsuarios(): Promise<Usuario[]> {
    try {
        const res = await fetch(`${BASE_URL}/usuarios`);
        return await res.json();
    } catch (error) { console.error("Error al obtener usuarios", error); return []; }
}

export async function postUsuarios(user: Usuario): Promise<Usuario> {
    try {
        const res = await fetch(`${BASE_URL}/usuarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al registrar usuario", error);
        throw error;
    }
}

export async function updateUsuario(id: string, userData: Partial<Usuario>): Promise<Usuario> {
    try {
        const res = await fetch(`${BASE_URL}/usuarios/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al actualizar usuario", error);
        throw error;
    }
}

export async function deleteUsuario(id: string): Promise<void> {
    try {
        await fetch(`${BASE_URL}/usuarios/${id}`, { method: "DELETE" });
    } catch (error) { console.error("Error al eliminar usuario", error); }
}

// --- SESION ---
export async function getSesionActual(): Promise<Usuario[]> {
    try {
        const res = await fetch(`${BASE_URL}/session`);
        return await res.json();
    } catch (error) { console.error("Error al obtener sesión", error); return []; }
}

export async function crearSesion(user: Usuario): Promise<Usuario> {
    try {
        const res = await fetch(`${BASE_URL}/session`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al crear sesión", error);
        throw error;
    }
}

export async function updateSesion(id: string, sessionData: Partial<Usuario>): Promise<Usuario> {
    try {
        const res = await fetch(`${BASE_URL}/session/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sessionData)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al actualizar sesión", error);
        throw error;
    }
}

export async function cerrarSesion(id: string): Promise<void> {
    try {
        await fetch(`${BASE_URL}/session/${id}`, { method: "DELETE" });
    } catch (error) { console.error("Error al cerrar sesión", error); }
}

// --- CARRITO ---
export async function getCarrito(): Promise<CarritoItem[]> {
    try {
        const res = await fetch(`${BASE_URL}/carrito`);
        return await res.json();
    } catch (error) { 
        console.error("Error al obtener carrito", error);
        return [];
    }
}

// --- PEDIDOS ---
export async function getPedidos(): Promise<Pedido[]> {
    try {
        const res = await fetch(`${BASE_URL}/pedidos`);
        return await res.json();
    } catch (error) { 
        console.error("Error al obtener pedidos", error);
        return [];
    }
}

export async function postPedido(pedido: Pedido): Promise<Pedido> {
    try {
        const res = await fetch(`${BASE_URL}/pedidos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedido)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al registrar pedido", error);
        throw error;
    }
}

export async function agregarAlCarrito(item: Partial<CarritoItem>): Promise<CarritoItem> {
    try {
        const res = await fetch(`${BASE_URL}/carrito`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
        });
        return await res.json();
    } catch (error) { 
        console.error("Error al agregar al carrito", error);
        throw error;
    }
}

export async function eliminarDelCarrito(id: string): Promise<void> {
    try {
        await fetch(`${BASE_URL}/carrito/${id}`, { method: "DELETE" });
    } catch (error) { console.error("Error al eliminar del carrito", error); }
}

export async function limpiarCarrito(): Promise<void> {
    try {
        const items = await getCarrito();
        for (let item of items) {
            await fetch(`${BASE_URL}/carrito/${item.id}`, { method: "DELETE" });
        }
    } catch (error) { console.error("Error al limpiar carrito", error); }
}

const apiService = {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getUsuarios,
    postUsuarios,
    updateUsuario,
    deleteUsuario,
    getSesionActual,
    crearSesion,
    updateSesion,
    cerrarSesion,
    getCarrito,
    getPedidos,
    postPedido,
    agregarAlCarrito,
    eliminarDelCarrito,
    limpiarCarrito
};

export default apiService;
