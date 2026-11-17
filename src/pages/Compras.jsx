import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Compras() {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false); // Estado para el menú

  const [proveedores, setProveedores] = useState([]);
  const [almacen, setAlmacen] = useState([]);
  
  const [compra, setCompra] = useState({ proveedorId: '', productoCatalogoId: '', cantidad: 1, autor: '' });

  useEffect(() => {
    const pGuardados = localStorage.getItem('proveedoresLibreria');
    if (pGuardados) setProveedores(JSON.parse(pGuardados));
    const aGuardados = localStorage.getItem('almacenLibreria');
    if (aGuardados) setAlmacen(JSON.parse(aGuardados));
  }, []);

  const handleChange = (e) => { setCompra({ ...compra, [e.target.name]: e.target.value }); };

  const proveedorSeleccionado = proveedores.find(p => p.id.toString() === compra.proveedorId);
  const productoSeleccionado = proveedorSeleccionado?.catalogo.find((_, index) => index.toString() === compra.productoCatalogoId);

  const registrarCompra = (e) => {
    e.preventDefault();
    if (!compra.proveedorId || compra.productoCatalogoId === '' || !productoSeleccionado) return alert('Llena todos los campos');

    const cantidadNum = parseInt(compra.cantidad);
    const costoUnitario = productoSeleccionado.precioCosto;
    const autorIngresado = compra.autor.trim(); 

    const itemEnAlmacen = almacen.find(item => item.nombre.toLowerCase() === productoSeleccionado.nombre.toLowerCase());

    let almacenActualizado;
    if (itemEnAlmacen) {
      almacenActualizado = almacen.map(item => {
        if (item.id === itemEnAlmacen.id) {
          return { ...item, stock: item.stock + cantidadNum, costoCompra: costoUnitario, autorMarca: autorIngresado ? autorIngresado : item.autorMarca };
        }
        return item;
      });
    } else {
      almacenActualizado = [...almacen, { id: Date.now(), nombre: productoSeleccionado.nombre, tipo: 'Libro', costoCompra: costoUnitario, stock: cantidadNum, autorMarca: autorIngresado }];
    }

    setAlmacen(almacenActualizado);
    localStorage.setItem('almacenLibreria', JSON.stringify(almacenActualizado));

    const historialComprasStr = localStorage.getItem('historialCompras');
    const historialCompras = historialComprasStr ? JSON.parse(historialComprasStr) : [];
    
    const nuevaCompra = { id: Date.now(), fecha: new Date().toLocaleString(), proveedor: proveedorSeleccionado.nombre, producto: productoSeleccionado.nombre, cantidad: cantidadNum, costoUnitario: costoUnitario, total: cantidadNum * costoUnitario };

    localStorage.setItem('historialCompras', JSON.stringify([...historialCompras, nuevaCompra]));

    alert(`¡Compra registrada! Ingresaron ${cantidadNum} unidades de "${productoSeleccionado.nombre}".`);
    setCompra({ proveedorId: '', productoCatalogoId: '', cantidad: 1, autor: '' });
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      
      {/* HEADER RESPONSIVE */}
      <header style={{ backgroundColor: '#2e7d32', color: 'white', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>🛒 Gestión de Compras</h2>
          <button onClick={() => setMenuAbierto(!menuAbierto)} style={{ display: window.innerWidth < 768 ? 'block' : 'none', backgroundColor: 'transparent', color: 'white', border: '2px solid white', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold' }}>☰ Menú</button>
        </div>
        
        <div style={{ display: window.innerWidth < 768 && !menuAbierto ? 'none' : 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={() => navigate('/almacen')} style={{ padding: '8px 12px', backgroundColor: '#1a237e', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Ir al Almacén</button>
          <button onClick={() => navigate('/proveedores')} style={{ padding: '8px 12px', backgroundColor: '#4a148c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Proveedores</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); navigate('/login'); }} style={{ padding: '8px 12px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '20px' }}>➕ Registrar Compra</h2>
          <form onSubmit={registrarCompra} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <select name="proveedorId" value={compra.proveedorId} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="">Selecciona un Proveedor...</option>
              {proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            <select name="productoCatalogoId" value={compra.productoCatalogoId} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="">Selecciona el Producto...</option>
              {!compra.proveedorId ? <option value="" disabled>👆 Primero selecciona un proveedor.</option> : proveedorSeleccionado?.catalogo.length === 0 ? <option value="" disabled>⚠️ Este proveedor no tiene productos.</option> : proveedorSeleccionado?.catalogo.map((prod, index) => <option key={index} value={index}>{prod.nombre} - S/ {prod.precioCosto.toFixed(2)}</option>)}
            </select>
            {compra.productoCatalogoId !== '' && <input type="text" name="autor" placeholder="Autor del libro" value={compra.autor} onChange={handleChange} style={{ padding: '12px', backgroundColor: '#f0f4c3', border: '1px solid #ccc', borderRadius: '5px' }} />}
            <input type="number" name="cantidad" min="1" placeholder="Cantidad comprada" value={compra.cantidad} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} />
            <button type="submit" disabled={!compra.proveedorId || compra.productoCatalogoId === ''} style={{ padding: '15px', backgroundColor: (!compra.proveedorId || compra.productoCatalogoId === '') ? '#ccc' : '#2e7d32', color: 'white', border: 'none', borderRadius: '5px', cursor: (!compra.proveedorId || compra.productoCatalogoId === '') ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '16px' }}>Registrar Compra</button>
          </form>
        </div>

        <h2 style={{ fontSize: '20px' }}>📋 Historial de Compras</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {JSON.parse(localStorage.getItem('historialCompras') || '[]').reverse().map(c => (
            <div key={c.id} style={{ backgroundColor: 'white', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #2e7d32' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '5px' }}>
                <strong style={{ color: '#2e7d32' }}>Compra a: {c.proveedor}</strong>
                <span style={{ fontSize: '12px', color: '#999' }}>{c.fecha}</span>
              </div>
              <p style={{ margin: '5px 0', fontSize: '14px' }}>Producto: <strong>{c.producto}</strong> | Cant: <strong>{c.cantidad} uds.</strong></p>
              <p style={{ margin: '5px 0', fontSize: '14px' }}>Costo Unit: S/ {c.costoUnitario.toFixed(2)} | <strong>Total: S/ {c.total.toFixed(2)}</strong></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}