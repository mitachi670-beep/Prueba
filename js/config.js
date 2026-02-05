/**
 * Configuración compartida de rutas y API
 * Archivo central para la configuración del proyecto
 */

// =============== CONFIGURACIÓN DE API ===============
const CONFIG = {
    // URL base del backend (cambiar según tu servidor)
    API_BASE_URL: 'http://localhost:3000/api',
    
    // Rutas de la aplicación
    ROUTES: {
        // Página de ventas (inicio)
        VENTAS: '/',
        VENTAS_INDEX: '/index.html',
        
        // Panel de administración/inventario
        ADMIN: '/admin/',
        ADMIN_INDEX: '/admin/index.html',
        ADMIN_CSS: '/admin/css/admin.css',
        ADMIN_JS: '/admin/js/admin.js',
    },
    
    // Endpoints de API
    ENDPOINTS: {
        // Productos
        PRODUCTOS: '/productos',
        PRODUCTOS_BUSCAR: '/productos/buscar',
        PRODUCTOS_CREATE: '/productos',
        PRODUCTOS_UPDATE: '/productos/:id',
        PRODUCTOS_DELETE: '/productos/:id',
        
        // Ventas
        VENTAS: '/ventas',
        VENTAS_CREATE: '/ventas',
        VENTAS_HISTORIAL: '/ventas',
    },
    
    // Configuración de aplicación
    APP: {
        NOMBRE: 'Sistema de Inventario y Ventas',
        VERSION: '1.0.0',
        IMPUESTO: 0.10, // 10%
    }
};

/**
 * Función auxiliar para construir URLs de API
 * @param {string} endpoint - El endpoint sin la URL base
 * @returns {string} URL completa
 */
function buildApiUrl(endpoint) {
    return CONFIG.API_BASE_URL + endpoint;
}

/**
 * Función auxiliar para obtener la URL completa de una ruta
 * @param {string} routeKey - Clave de la ruta en CONFIG.ROUTES
 * @returns {string} URL completa de la ruta
 */
function getRoute(routeKey) {
    return CONFIG.ROUTES[routeKey] || '/';
}

// Log de configuración
console.log(`%c${CONFIG.APP.NOMBRE} v${CONFIG.APP.VERSION}`, 'color: #667eea; font-weight: bold; font-size: 14px;');
console.log(`%cAPI Base URL: ${CONFIG.API_BASE_URL}`, 'color: #764ba2;');
