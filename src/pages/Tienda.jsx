import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FabricaProductos from '../components/FabricaProductos';
import styles from './Tienda.module.css';

export default function Tienda() {
  const navigate = useNavigate();
  
  // 1. Leemos quién es el usuario
  const sesionStr = localStorage.getItem('sesionLibreria');
  const sesion = sesionStr ? JSON.parse(sesionStr) : null;
  const esAdmin = sesion?.rol === 'ADMIN';

  // 2. Estado del inventario
  const [productos, setProductos] = useState(() => {
    const guardado = localStorage.getItem('inventarioLibreria');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [busqueda, setBusqueda] = useState('');
  const [boleta, setBoleta] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const productosPorPagina = 8;

  useEffect(() => {
    const handleStorageChange = () => {
      const guardado = localStorage.getItem('inventarioLibreria');
      if (guardado) setProductos(JSON.parse(guardado));
    };

    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 3. Estado del carrito
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem('carritoLibreria');
    return guardado ? JSON.parse(guardado) : [];
  });

  useEffect(() => {
    localStorage.setItem('carritoLibreria', JSON.stringify(carrito));
  }, [carrito]);

  // 1. Agregar producto validando el stock
  const agregarAlCarrito = (producto) => {
    const productoOriginal = productos.find(p => p.nombre === producto.nombre);
    
    const stockRealDB = productoOriginal ? parseInt(productoOriginal.stock) : 0;
    const stockDisponible = isNaN(stockRealDB) ? 0 : stockRealDB;

    const enCarrito = carrito.find(item => item.nombre === producto.nombre);
    const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;

    if (cantidadEnCarrito >= stockDisponible) {
      alert(`Lo sentimos, solo quedan ${stockDisponible} unidades de ${producto.nombre}.`);
      return;
    }

    if (enCarrito) {
      setCarrito(carrito.map(item => 
        item.nombre === producto.nombre ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  // 2. Restar cantidad
  const restarDelCarrito = (nombre) => {
    setCarrito(carrito.map(item => {
      if (item.nombre === nombre) {
        const nuevaCantidad = item.cantidad > 1 ? item.cantidad - 1 : 1;
        return { ...item, cantidad: nuevaCantidad };
      }
      return item;
    }));
  };

  // 3. Eliminar producto por completo
  const eliminarDelCarrito = (nombre) => {
    setCarrito(carrito.filter(item => item.nombre !== nombre));
  };

  // 4. Finalizar Compra (Actualiza BD, Guarda Historial y Genera Boleta)
  const finalizarCompra = () => {
    if (carrito.length === 0) return;
    
    // --- 1. ACTUALIZAR STOCK EN EL ALMACÉN ---
    const almacenGuardado = localStorage.getItem('almacenLibreria');
    if (almacenGuardado) {
      let almacen = JSON.parse(almacenGuardado);
      const almacenActualizado = almacen.map(prod => {
        const itemComprado = carrito.find(c => c.nombre === prod.nombre);
        if (itemComprado) {
          return { ...prod, stock: prod.stock - itemComprado.cantidad };
        }
        return prod;
      });
      localStorage.setItem('almacenLibreria', JSON.stringify(almacenActualizado));
    }

    // Actualizamos el catálogo
    const inventarioActualizado = productos.map(prod => {
      const itemComprado = carrito.find(c => c.nombre === prod.nombre);
      if (itemComprado) {
        const stockActual = parseInt(prod.stock) || 0;
        return { ...prod, stock: stockActual - itemComprado.cantidad };
      }
      return prod;
    });
    setProductos(inventarioActualizado);
    localStorage.setItem('inventarioLibreria', JSON.stringify(inventarioActualizado));

    // --- 2. GUARDAR LA VENTA EN EL HISTORIAL ---
    const ventasGuardadas = localStorage.getItem('ventasLibreria');
    const ventas = ventasGuardadas ? JSON.parse(ventasGuardadas) : [];
    
    const nuevaVenta = {
      id: Date.now(),
      fecha: new Date().toLocaleString(),
      cliente: sesion?.usuario || 'Cliente',
      items: [...carrito],
      total: totalPagar
    };

    localStorage.setItem('ventasLibreria', JSON.stringify([...ventas, nuevaVenta]));
    // --------------------------------------------

    // CÁLCULO DEL IGV (18%) Y BOLETA
    const total = totalPagar;
    const subtotal = total / 1.18;
    const igv = total - subtotal;

    setBoleta({
      items: [...carrito],
      subtotal: subtotal,
      igv: igv,
      total: total,
      fecha: new Date().toLocaleString()
    });

    setCarrito([]); 
  };

  const cerrarSesion = () => {
    localStorage.removeItem('sesionLibreria');
    localStorage.removeItem('carritoLibreria');
    navigate('/login');
  };

  // Cálculos del carrito
  const totalPagar = carrito.reduce((suma, item) => suma + (item.precio * item.cantidad), 0);
  const totalItems = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  // Filtramos los productos
  const productosFiltrados = productos.filter((prod) => {
    const termino = busqueda.toLowerCase();
    const coincideNombre = prod.nombre.toLowerCase().includes(termino);
    const coincideTipo = prod.tipo.toLowerCase().includes(termino);
    const coincideGenero = prod.genero && prod.genero.toLowerCase().includes(termino);

    return coincideNombre || coincideTipo || coincideGenero;
  });

  // Lógica de Paginación
  const indiceUltimoProducto = paginaActual * productosPorPagina;
  const indicePrimerProducto = indiceUltimoProducto - productosPorPagina;
  const productosPaginados = productosFiltrados.slice(indicePrimerProducto, indiceUltimoProducto);
  const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h2 className={styles.logo}>🏪 Librería Zonal</h2>
          
          <div className={styles.cartInfo}>
            {esAdmin ? (
              <>
                <span style={{ backgroundColor: '#ff9800', padding: '5px 10px', borderRadius: '15px', fontWeight: 'bold' }}>👑 Modo Admin</span>
                <button onClick={() => navigate('/admin')} style={{ backgroundColor: '#2e7d32', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Ir al Panel
                </button>
              </>
            ) : (
              <>
                <span>🛒 {totalItems} items</span>
                <span className={styles.total}>Total: S/{totalPagar.toFixed(2)}</span>
              </>
            )}
            
            <button onClick={cerrarSesion} className={styles.btnLogout}>Salir</button>
          </div>
        </div>
      </header>

      {/* PANEL DEL CARRITO */}
      {carrito.length > 0 && !esAdmin && (
        <div style={{ backgroundColor: '#fff', padding: '15px', margin: '20px auto', maxWidth: '800px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>🛒 Tu Carrito</h3>
          
          {carrito.map((item) => (
            <div key={item.nombre} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0', padding: '10px 0' }}>
              <div>
                <strong>{item.nombre}</strong> <br/>
                <small>S/ {item.precio.toFixed(2)} c/u</small>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => restarDelCarrito(item.nombre)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#eee', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>-</button>
                <span style={{ fontWeight: 'bold' }}>{item.cantidad}</span>
                <button onClick={() => agregarAlCarrito(item)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#eee', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>+</button>
                
                <button onClick={() => eliminarDelCarrito(item.nombre)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#ffebee', color: '#d32f2f', border: 'none', borderRadius: '5px', marginLeft: '15px' }}>
                  🗑️
                </button>
              </div>
            </div>
          ))}
          
          <div style={{ textAlign: 'right', marginTop: '15px' }}>
            <button onClick={finalizarCompra} style={{ padding: '10px 20px', backgroundColor: '#2e7d32', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              Finalizar Compra (S/ {totalPagar.toFixed(2)})
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE LA BOLETA CON DESGLOSE DE IGV */}
      {boleta && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div id="boleta-imprimible" style={{
            backgroundColor: 'white', padding: '30px', borderRadius: '10px', maxWidth: '400px', width: '90%',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)', textAlign: 'center'
          }}>
            <h2 style={{ color: '#2e7d32', marginTop: 0 }}>✅ ¡Gracias por tu compra!</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>Boleta Electrónica - Librería Zonal</p>
            
            <div style={{ textAlign: 'left', borderTop: '1px dashed #ccc', borderBottom: '1px dashed #ccc', padding: '15px 0', marginBottom: '15px' }}>
              {boleta.items.map((item, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span>{item.cantidad} x {item.nombre}</span>
                  <span>S/ {(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555', marginBottom: '5px' }}>
              <span>SUBTOTAL:</span>
              <span>S/ {boleta.subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#555', marginBottom: '15px' }}>
              <span>IGV (18%):</span>
              <span>S/ {boleta.igv.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', marginBottom: '10px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
              <span>TOTAL PAGADO:</span>
              <span>S/ {boleta.total.toFixed(2)}</span>
            </div>

            <p style={{ fontSize: '12px', color: '#999', marginBottom: '20px' }}>
              Fecha: {boleta.fecha}
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => window.print()} style={{ flex: 1, padding: '12px', backgroundColor: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                🖨️ Imprimir
              </button>
              
              <button onClick={() => setBoleta(null)} style={{ flex: 1, padding: '12px', backgroundColor: '#4a148c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className={styles.main}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>{esAdmin ? 'Vista de Cliente (Admin)' : 'Catálogo de Productos'}</h1>
          <p className={styles.subtitle}>Encuentra lo mejor para tus estudios y colección</p>
          
          <input 
            type="text" 
            placeholder="🔍 Buscar por nombre o categoría (Ej: Libro, Comic)..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ padding: '12px', width: '100%', maxWidth: '500px', marginTop: '20px', borderRadius: '25px', border: '1px solid #ccc', fontSize: '16px', outline: 'none', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}
          />
        </div>
        
        <div className={styles.grid}>
          {productosPaginados.length === 0 ? (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', fontSize: '18px', color: '#666', marginTop: '20px' }}>
              😢 No se encontraron productos que coincidan con "{busqueda}".
            </p>
          ) : (
            productosPaginados.map((prod) => {
              const enCarrito = carrito.find(item => item.nombre === prod.nombre);
              const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;
              
              const stockBase = parseInt(prod.stock, 10) || 0;
              const stockVisual = stockBase - cantidadEnCarrito;

              return (
                <FabricaProductos 
                  key={prod.id} 
                  tipo={prod.tipo} 
                  nombre={prod.nombre} 
                  precio={prod.precio} 
                  imagen={prod.imagen} 
                  autor={prod.autor} 
                  marca={prod.marca} 
                  genero={prod.genero} 
                  stock={stockVisual} 
                  onAgregar={agregarAlCarrito} 
                  esAdmin={esAdmin} 
                />
              );
            })
          )}
        </div>

        {totalPaginas > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '40px', flexWrap: 'wrap' }}>
            {Array.from({ length: totalPaginas }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => {
                  setPaginaActual(index + 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{
                  padding: '10px 15px',
                  cursor: 'pointer',
                  backgroundColor: paginaActual === index + 1 ? '#4a148c' : '#e0e0e0',
                  color: paginaActual === index + 1 ? 'white' : '#333',
                  border: 'none',
                  borderRadius: '5px',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}