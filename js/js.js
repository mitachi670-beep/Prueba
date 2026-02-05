// =============== ELEMENTOS DEL DOM ===============
const productosGrid = document.getElementById('productosGrid');
const cartItems = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const impuestoEl = document.getElementById('impuesto');
const totalEl = document.getElementById('total');
const btnBuscar = document.getElementById('btnBuscar');
const searchInput = document.getElementById('searchInput');
const btnProcesarVenta = document.getElementById('btnProcesarVenta');
const btnVaciarCarrito = document.getElementById('btnVaciarCarrito');
const toast = document.getElementById('toast');

// Modal de cantidad
const modalCantidad = document.getElementById('modalCantidad');
const modalProductoNombre = document.getElementById('modalProductoNombre');
const productoIdModal = document.getElementById('productoIdModal');
const stockDisponible = document.getElementById('stockDisponible');
const cantidadInput = document.getElementById('cantidadInput');
const btnMenos = document.getElementById('btnMenos');
const btnMas = document.getElementById('btnMas');
const btnAgregarCarrito = document.getElementById('btnAgregarCarrito');
const btnCancelarCantidad = document.getElementById('btnCancelarCantidad');
const closeBtn = document.querySelector('.close');

// Modal de venta exitosa
const modalVentaExitosa = document.getElementById('modalVentaExitosa');
const ventaDetalles = document.getElementById('ventaDetalles');
const btnNuevaVenta = document.getElementById('btnNuevaVenta');

// =============== VARIABLES GLOBALES ===============
let productosDisponibles = [];
let carrito = [];
let productoSeleccionado = null;

// =============== INICIALIZACIÓN ===============
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    establecerEventListeners();
});

// =============== EVENT LISTENERS ===============
function establecerEventListeners() {
    // Búsqueda
    btnBuscar.addEventListener('click', buscarProductos);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') buscarProductos();
    });

    // Carrito
    btnProcesarVenta.addEventListener('click', procesarVenta);
    btnVaciarCarrito.addEventListener('click', vaciarCarrito);

    // Modal de cantidad
    btnMenos.addEventListener('click', () => decrementarCantidad());
    btnMas.addEventListener('click', () => incrementarCantidad());
    btnAgregarCarrito.addEventListener('click', agregarAlCarrito);
    btnCancelarCantidad.addEventListener('click', cerrarModalCantidad);
    closeBtn.addEventListener('click', cerrarModalCantidad);
    window.addEventListener('click', cerrarModalAlHacerClick);

    // Modal de venta exitosa
    btnNuevaVenta.addEventListener('click', cerrarModalVentaExitosa);
}

// =============== FUNCIONES DE PRODUCTOS ===============
async function cargarProductos() {
    try {
        productosGrid.innerHTML = '<div class="loading">⏳ Cargando productos...</div>';

        const response = await fetch(buildApiUrl(CONFIG.ENDPOINTS.PRODUCTOS));

        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        productosDisponibles = await response.json();
        mostrarProductos(productosDisponibles);

    } catch (error) {
        console.warn('No se pudo conectar al backend. Usando datos de demostración.', error);
        // Datos de demostración
        productosDisponibles = [
            {
                id: 1,
                nombre: 'Laptop Dell XPS 13',
                descripcion: 'Laptop ultradelgada de alta performance',
                precio: 1299.99,
                stock: 5,
                categoria: 'Electrónica'
            },
            {
                id: 2,
                nombre: 'Mouse Logitech',
                descripcion: 'Mouse inalámbrico ergonómico',
                precio: 45.99,
                stock: 25,
                categoria: 'Electrónica'
            },
            {
                id: 3,
                nombre: 'Teclado Mecánico RGB',
                descripcion: 'Teclado gaming con switches mecánicos',
                precio: 89.99,
                stock: 12,
                categoria: 'Electrónica'
            },
            {
                id: 4,
                nombre: 'Monitor LG 27"',
                descripcion: 'Monitor 4K con soporte USB-C',
                precio: 399.99,
                stock: 3,
                categoria: 'Electrónica'
            },
            {
                id: 5,
                nombre: 'Auriculares Sony WH-1000',
                descripcion: 'Auriculares con cancelación de ruido',
                precio: 349.99,
                stock: 8,
                categoria: 'Electrónica'
            },
            {
                id: 6,
                nombre: 'Webcam Logitech 4K',
                descripcion: 'Cámara web 4K para streaming',
                precio: 129.99,
                stock: 0,
                categoria: 'Electrónica'
            }
        ];
        mostrarProductos(productosDisponibles);
        mostrarNotificacion('Usando datos de demostración. Backend no disponible.', 'warning');
    }
}

function mostrarProductos(productos) {
    if (productos.length === 0) {
        productosGrid.innerHTML = '<div class="loading">📭 No hay productos disponibles</div>';
        return;
    }

    productosGrid.innerHTML = productos.map(producto => `
        <div class="product-card">
            <div class="product-image">📦</div>
            <div class="product-body">
                <div class="product-name">${producto.nombre}</div>
                <div class="product-category">${producto.categoria}</div>
                <div class="product-description">${producto.descripcion}</div>
                <div class="product-footer">
                    <div>
                        <div class="product-price">$${parseFloat(producto.precio).toFixed(2)}</div>
                        <div class="product-stock ${producto.stock === 0 ? 'out' : producto.stock <= 5 ? 'low' : ''}">
                            ${producto.stock > 0 ? `${producto.stock} en stock` : 'Agotado'}
                        </div>
                    </div>
                    <button class="btn-vender" onclick="abrirModalCantidad(${producto.id})" ${producto.stock === 0 ? 'disabled' : ''}>
                        Vender
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// =============== FUNCIONES DE MODAL DE CANTIDAD ===============
function abrirModalCantidad(id) {
    const producto = productosDisponibles.find(p => p.id === id);
    if (!producto) return;

    productoSeleccionado = producto;
    productoIdModal.value = id;
    modalProductoNombre.textContent = `Vender: ${producto.nombre}`;
    stockDisponible.textContent = producto.stock;
    cantidadInput.value = '1';
    cantidadInput.max = producto.stock;

    modalCantidad.classList.add('show');
}

function cerrarModalCantidad() {
    modalCantidad.classList.remove('show');
    productoSeleccionado = null;
}

function cerrarModalAlHacerClick(event) {
    if (event.target === modalCantidad) {
        cerrarModalCantidad();
    }
    if (event.target === modalVentaExitosa) {
        cerrarModalVentaExitosa();
    }
}

function decrementarCantidad() {
    const valor = parseInt(cantidadInput.value) || 1;
    if (valor > 1) {
        cantidadInput.value = valor - 1;
    }
}

function incrementarCantidad() {
    const valor = parseInt(cantidadInput.value) || 1;
    const max = parseInt(cantidadInput.max);
    if (valor < max) {
        cantidadInput.value = valor + 1;
    }
}

function agregarAlCarrito() {
    const cantidad = parseInt(cantidadInput.value);
    if (!productoSeleccionado || cantidad <= 0) {
        mostrarNotificacion('Cantidad inválida', 'error');
        return;
    }

    // Verificar si el producto ya está en el carrito
    const itemExistente = carrito.find(item => item.id === productoSeleccionado.id);

    if (itemExistente) {
        itemExistente.cantidad += cantidad;
    } else {
        carrito.push({
            id: productoSeleccionado.id,
            nombre: productoSeleccionado.nombre,
            precio: productoSeleccionado.precio,
            cantidad: cantidad
        });
    }

    mostrarNotificacion(`✅ ${productoSeleccionado.nombre} agregado al carrito`, 'success');
    actualizarCarrito();
    cerrarModalCantidad();
}

// =============== FUNCIONES DEL CARRITO ===============
function actualizarCarrito() {
    // Actualizar items del carrito
    if (carrito.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">El carrito está vacío</div>';
        btnProcesarVenta.disabled = true;
        btnVaciarCarrito.disabled = true;
    } else {
        cartItems.innerHTML = carrito.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.nombre}</div>
                    <div class="cart-item-details">${item.cantidad} × $${parseFloat(item.precio).toFixed(2)}</div>
                </div>
                <div class="cart-item-price">$${(item.cantidad * item.precio).toFixed(2)}</div>
                <button class="btn-remove-item" onclick="eliminarDelCarrito(${index})">✕</button>
            </div>
        `).join('');
        btnProcesarVenta.disabled = false;
        btnVaciarCarrito.disabled = false;
    }

    // Actualizar totales
    const subtotal = carrito.reduce((sum, item) => sum + (item.cantidad * item.precio), 0);
    const impuesto = subtotal * CONFIG.APP.IMPUESTO;
    const total = subtotal + impuesto;

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    impuestoEl.textContent = `$${impuesto.toFixed(2)}`;
    totalEl.textContent = `$${total.toFixed(2)}`;
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
    mostrarNotificacion('Producto removido del carrito', 'info');
}

function vaciarCarrito() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito ya está vacío', 'warning');
        return;
    }

    if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
        carrito = [];
        actualizarCarrito();
        mostrarNotificacion('Carrito vaciado', 'info');
    }
}

// =============== FUNCIONES DE VENTA ===============
async function procesarVenta() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito está vacío', 'error');
        return;
    }

    try {
        // Preparar datos de venta
        const venta = {
            items: carrito,
            subtotal: parseFloat(subtotalEl.textContent.replace('$', '')),
            impuesto: parseFloat(impuestoEl.textContent.replace('$', '')),
            total: parseFloat(totalEl.textContent.replace('$', '')),
            fecha: new Date().toISOString()
        };

        // Intentar enviar venta al backend
        const response = await fetch(buildApiUrl(CONFIG.ENDPOINTS.VENTAS_CREATE), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(venta)
        });

        if (!response.ok) {
            throw new Error('Error al procesar venta');
        }

        mostrarVentaExitosa(venta);
        carrito = [];
        actualizarCarrito();

    } catch (error) {
        console.warn('Backend no disponible. Procesando venta localmente...', error);
        // Procesamiento local
        const venta = {
            items: carrito,
            subtotal: parseFloat(subtotalEl.textContent.replace('$', '')),
            impuesto: parseFloat(impuestoEl.textContent.replace('$', '')),
            total: parseFloat(totalEl.textContent.replace('$', '')),
            fecha: new Date().toISOString()
        };
        
        mostrarVentaExitosa(venta);
        carrito = [];
        actualizarCarrito();
    }
}

function mostrarVentaExitosa(venta) {
    const itemsHTML = venta.items.map(item => `
        <div class="venta-item">
            <div>
                <div>${item.nombre}</div>
                <div class="venta-item-cantidad">${item.cantidad} unidades × $${parseFloat(item.precio).toFixed(2)}</div>
            </div>
            <div>$${(item.cantidad * item.precio).toFixed(2)}</div>
        </div>
    `).join('');

    const ahora = new Date();
    const fechaHora = ahora.toLocaleString('es-ES');

    ventaDetalles.innerHTML = `
        <div style="margin-bottom: 15px; text-align: center; color: var(--secondary-color);">
            ${fechaHora}
        </div>
        ${itemsHTML}
        <div class="venta-total-final">
            Total: $${parseFloat(venta.total).toFixed(2)}
        </div>
    `;

    modalVentaExitosa.classList.add('show');
}

function cerrarModalVentaExitosa() {
    modalVentaExitosa.classList.remove('show');
}

// =============== FUNCIONES DE BÚSQUEDA ===============
async function buscarProductos() {
    const termino = searchInput.value.toLowerCase();

    if (!termino) {
        mostrarProductos(productosDisponibles);
        return;
    }

    try {
        const response = await fetch(buildApiUrl(CONFIG.ENDPOINTS.PRODUCTOS_BUSCAR) + `?q=${encodeURIComponent(termino)}`);

        if (!response.ok) throw new Error('Error en búsqueda');

        const resultados = await response.json();
        mostrarProductos(resultados);

    } catch (error) {
        console.warn('Búsqueda en servidor no disponible, buscando localmente...', error);
        // Búsqueda local
        const resultados = productosDisponibles.filter(p =>
            p.nombre.toLowerCase().includes(termino) ||
            p.descripcion.toLowerCase().includes(termino) ||
            p.categoria.toLowerCase().includes(termino)
        );
        mostrarProductos(resultados);
    }
}

// =============== FUNCIONES AUXILIARES ===============
function mostrarNotificacion(mensaje, tipo = 'success') {
    toast.textContent = mensaje;
    toast.className = `toast show ${tipo}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Log de versión
console.log('Sistema de Ventas v1.0 - Cliente');
console.log('Rutas configuradas desde config.js');
