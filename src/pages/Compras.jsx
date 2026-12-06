import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Compras() {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [proveedores, setProveedores] = useState([]);
  const [almacen, setAlmacen] = useState([]);
  const [historialCompras, setHistorialCompras] = useState([]);
  const [compra, setCompra] = useState({ proveedorId: '', productoCatalogoId: '', cantidad: 1, autor: '' });

  const cargarDatos = () => {
    fetch('http://localhost:3001/proveedores').then(res => res.json()).then(data => setProveedores(data));
    fetch('http://localhost:3001/almacen').then(res => res.json()).then(data => setAlmacen(data));
    fetch('http://localhost:3001/compras').then(res => res.json()).then(data => setHistorialCompras(data));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => { setCompra({ ...compra, [e.target.name]: e.target.value }); };

  const proveedorSeleccionado = proveedores.find(p => p.id.toString() === compra.proveedorId);
  
  // Parsear catálogo si viene como string
  const catalogoProveedor = proveedorSeleccionado?.catalogo 
    ? (typeof proveedorSeleccionado.catalogo === 'string' ? JSON.parse(proveedorSeleccionado.catalogo) : proveedorSeleccionado.catalogo) 
    : [];
  
  const productoSeleccionado = catalogoProveedor.find((_, index) => index.toString() === compra.productoCatalogoId);

  const handleProductoChange = (e) => {
    const index = e.target.value;
    const prod = catalogoProveedor[index];
    setCompra({ ...compra, productoCatalogoId: index, autor: prod ? (prod.autor || '') : '' });
  };

  const registrarCompra = async (e) => {
    e.preventDefault();
    if (!compra.proveedorId || compra.productoCatalogoId === '' || !productoSeleccionado) return alert('Llena todos los campos');

    const cantidadNum = parseInt(compra.cantidad);
    const costoUnitario = productoSeleccionado.precioCosto;
    const autorIngresado = compra.autor.trim(); 

    await fetch('http://localhost:3001/compras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proveedor: proveedorSeleccionado.nombre,
        producto: productoSeleccionado.nombre,
        cantidad: cantidadNum,
        costoUnitario: costoUnitario,
        total: cantidadNum * costoUnitario
      })
    });

    alert(`Pedido registrado. El stock se sumará cuando recibas la mercadería.`);
    setCompra({ proveedorId: '', productoCatalogoId: '', cantidad: 1, autor: '' });
    cargarDatos();
  };

  const recibirMercaderia = async (idCompra) => {
    if (!window.confirm('¿Confirmas que la mercadería llegó al almacén?')) return;

    const compraRecibida = historialCompras.find(c => c.id === idCompra);
    
    await fetch(`http://localhost:3001/compras/${idCompra}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'Recibido' })
    });

    const itemEnAlmacen = almacen.find(item => item.nombre.toLowerCase() === compraRecibida.producto.toLowerCase());
    
    if (itemEnAlmacen) {
      await fetch(`http://localhost:3001/almacen/${itemEnAlmacen.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...itemEnAlmacen, 
          stock: itemEnAlmacen.stock + compraRecibida.cantidad,
          costoCompra: compraRecibida.costoUnitario
        })
      });
    } else {
      await fetch('http://localhost:3001/almacen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: compraRecibida.producto,
          tipo: 'Libro',
          costoCompra: compraRecibida.costoUnitario,
          stock: compraRecibida.cantidad,
          autorMarca: compraRecibida.autor || ''
        })
      });
    }

    alert('¡Mercadería recibida e ingresada al Almacén!');
    cargarDatos();
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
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
          <h2 style={{ fontSize: '20px' }}>➕ Registrar Pedido a Proveedor</h2>
          <form onSubmit={registrarCompra} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <select name="proveedorId" value={compra.proveedorId} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="">Selecciona un Proveedor...</option>
              {proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            <select name="productoCatalogoId" value={compra.productoCatalogoId} onChange={handleProductoChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="">Selecciona el Producto...</option>
              {!compra.proveedorId ? <option value="" disabled>👆 Primero selecciona un proveedor.</option> : catalogoProveedor.length === 0 ? <option value="" disabled>⚠️ Este proveedor no tiene productos.</option> : catalogoProveedor.map((prod, index) => <option key={index} value={index}>{prod.nombre} - S/ {Number(prod.precioCosto).toFixed(2)}</option>)}
            </select>
            {compra.productoCatalogoId !== '' && (
              <input type="text" name="autor" placeholder="Autor del libro" value={compra.autor} onChange={handleChange} style={{ padding: '12px', backgroundColor: '#f0f4c3', border: '1px solid #ccc', borderRadius: '5px' }} />
            )}
            <input type="number" name="cantidad" min="1" placeholder="Cantidad pedida" value={compra.cantidad} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} />
            <button type="submit" disabled={!compra.proveedorId || compra.productoCatalogoId === ''} style={{ padding: '15px', backgroundColor: (!compra.proveedorId || compra.productoCatalogoId === '') ? '#ccc' : '#2e7d32', color: 'white', border: 'none', borderRadius: '5px', cursor: (!compra.proveedorId || compra.productoCatalogoId === '') ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '16px' }}>Registrar Pedido</button>
          </form>
        </div>

        <h2 style={{ fontSize: '20px' }}>📋 Pedidos y Recepciones</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {historialCompras.map(c => (
            <div key={c.id} style={{ backgroundColor: 'white', padding: '15px', borderRadius: '8px', borderLeft: c.estado === 'Pendiente' ? '5px solid #fbc02d' : '5px solid #2e7d32' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '5px' }}>
                <strong style={{ color: c.estado === 'Pendiente' ? '#f57f17' : '#2e7d32' }}>
                  {c.estado === 'Pendiente' ? '⏳ Pendiente de Llegada' : '✅ Recibido'} - {c.proveedor}
                </strong>
                <span style={{ fontSize: '12px', color: '#999' }}>{c.fecha ? new Date(c.fecha).toLocaleString() : ''}</span>
              </div>
              <p style={{ margin: '5px 0', fontSize: '14px' }}>Producto: <strong>{c.producto}</strong> | Cant: <strong>{c.cantidad} uds.</strong></p>
              {/* CONVERSIÓN A NÚMERO CON Number() */}
              <p style={{ margin: '5px 0', fontSize: '14px' }}>Costo Unit: S/ {Number(c.costoUnitario).toFixed(2)} | <strong>Total: S/ {Number(c.total).toFixed(2)}</strong></p>
              
              {c.estado === 'Pendiente' && (
                <button onClick={() => recibirMercaderia(c.id)} style={{ marginTop: '10px', padding: '8px 15px', backgroundColor: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
                  📦 Recibir Mercadería e Ingresar a Almacén
                </button>
              )}
            </div>
          ))}
          {historialCompras.length === 0 && <p style={{ color: '#999', textAlign: 'center' }}>Aún no hay pedidos registrados.</p>}
        </div>
      </div>
    </div>
  );
}