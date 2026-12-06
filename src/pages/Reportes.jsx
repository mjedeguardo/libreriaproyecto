import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Reportes() {
  const navigate = useNavigate();
  const [ventas, setVentas] = useState([]);
  const [almacen, setAlmacen] = useState([]);
  const [compras, setCompras] = useState([]);
  const [notas, setNotas] = useState([]);
  const [busquedaBoleta, setBusquedaBoleta] = useState('');

  const cargarDatos = () => {
    fetch('http://localhost:3001/ventas').then(res => res.json()).then(data => setVentas(data));
    fetch('http://localhost:3001/almacen').then(res => res.json()).then(data => setAlmacen(data));
    fetch('http://localhost:3001/compras').then(res => res.json()).then(data => setCompras(data));
    fetch('http://localhost:3001/notasCredito').then(res => res.json()).then(data => setNotas(data));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // CONVERSIÓN A NÚMERO PARA EVITAR ERRORES CON TEXTO
  const totalIngresos = ventas.reduce((suma, v) => suma + Number(v.total), 0);
  const totalCompras = compras.reduce((suma, c) => suma + Number(c.total), 0);
  const gananciaNeta = totalIngresos - totalCompras;

  const conteoProductos = {};
  ventas.forEach(venta => {
    const items = typeof venta.items === 'string' ? JSON.parse(venta.items) : venta.items;
    items.forEach(item => {
      conteoProductos[item.nombre] = (conteoProductos[item.nombre] || 0) + item.cantidad;
    });
  });
  const topProductos = Object.entries(conteoProductos).sort((a, b) => b[1] - a[1]).slice(0, 3);

  const stockBajo = almacen.filter(p => Number(p.stock) < 5);

  const anularVenta = async (codigoBoleta) => {
    const ventaEncontrada = ventas.find(v => v.codigoBoleta === codigoBoleta);
    if (!ventaEncontrada) return;

    const motivo = prompt(`Motivo de la anulación de la boleta ${codigoBoleta}:`);
    if (!motivo) return alert('Debes ingresar un motivo.');

    if (!window.confirm(`¿Confirmas la emisión de la NOTA DE CRÉDITO?`)) return;

    const correlativo = (notas.length + 1).toString().padStart(6, '0');
    const codigoNota = `NC-${correlativo}`;

    await fetch('http://localhost:3001/notasCredito', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        codigoNota,
        boletaAfectada: codigoBoleta,
        cliente: ventaEncontrada.cliente,
        monto: Number(ventaEncontrada.total),
        motivo
      })
    });

    const itemsVenta = typeof ventaEncontrada.items === 'string' ? JSON.parse(ventaEncontrada.items) : ventaEncontrada.items;
    for (const item of itemsVenta) {
      const itemAlmacen = almacen.find(a => a.nombre.toLowerCase() === item.nombre.toLowerCase());
      if (itemAlmacen) {
        await fetch(`http://localhost:3001/almacen/${itemAlmacen.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...itemAlmacen, stock: Number(itemAlmacen.stock) + item.cantidad })
        });
      }
    }

    await fetch(`http://localhost:3001/ventas/${ventaEncontrada.id}`, { method: 'DELETE' });

    alert(`✅ Nota de Crédito ${codigoNota} emitida. Stock devuelto.`);
    cargarDatos();
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <header style={{ backgroundColor: '#2c3e50', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, fontSize: '20px' }}>📊 Reportes y Estadísticas</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={() => navigate('/admin')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '13px' }}>Ir a Catálogo</button>
          <button onClick={() => navigate('/compras')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#2e7d32', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Ir a Compras</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); navigate('/login'); }} style={{ padding: '8px 12px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '30px' }}>
          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #1976d2' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>INGRESOS TOTALES</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1976d2' }}>S/ {totalIngresos.toFixed(2)}</p>
          </div>
          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #d32f2f' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>GASTOS EN COMPRAS</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#d32f2f' }}>S/ {totalCompras.toFixed(2)}</p>
          </div>
          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #2e7d32' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>GANANCIA NETA</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: gananciaNeta >= 0 ? '#2e7d32' : '#d32f2f' }}>S/ {gananciaNeta.toFixed(2)}</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px', fontSize: '16px' }}>🏆 Top 3 Libros</h3>
            {topProductos.length === 0 ? <p style={{ color: '#999' }}>Sin ventas.</p> : <ul style={{ listStyle: 'none', padding: 0 }}>{topProductos.map(([nombre, cantidad], index) => <li key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '13px' }}><span><strong>{index + 1}.</strong> {nombre}</span><span style={{ fontWeight: 'bold', color: '#1976d2' }}>{cantidad} uds.</span></li>)}</ul>}
          </div>
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#d32f2f', fontSize: '16px' }}>⚠️ Stock Bajo</h3>
            {stockBajo.length === 0 ? <p style={{ color: '#999' }}>Inventario saludable.</p> : <ul style={{ listStyle: 'none', padding: 0 }}>{stockBajo.map(p => <li key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '13px' }}><span>{p.nombre}</span><span style={{ fontWeight: 'bold', color: '#d32f2f' }}>{p.stock} uds.</span></li>)}</ul>}
          </div>
        </div>

        <div style={{ marginTop: '30px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px', fontSize: '16px' }}>🧾 Historial de Ventas</h3>
          <input type="text" placeholder="🔍 Buscar por código de boleta..." value={busquedaBoleta} onChange={(e) => setBusquedaBoleta(e.target.value)} style={{ padding: '10px', width: '100%', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ccc' }} />
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {ventas.filter(v => v.codigoBoleta?.toLowerCase().includes(busquedaBoleta.toLowerCase())).map(v => (
              <li key={v.id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', flexWrap: 'wrap', gap: '5px' }}>
                  <strong style={{ color: '#1976d2', fontSize: '14px' }}>Boleta: {v.codigoBoleta}</strong>
                  <span style={{ fontSize: '12px', color: '#999' }}>{new Date(v.fecha).toLocaleString()}</span>
                </div>
                <p style={{ margin: '5px 0', fontSize: '13px' }}>Cliente: {v.cliente} | Total: <strong>S/ {Number(v.total).toFixed(2)}</strong></p>
                <button onClick={() => anularVenta(v.codigoBoleta)} style={{ marginTop: '5px', padding: '5px 10px', backgroundColor: '#ffebee', color: '#d32f2f', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>Anular Venta (Nota de Crédito)</button>
              </li>
            ))}
            {ventas.length === 0 && <p style={{ color: '#999' }}>Aún no hay ventas.</p>}
          </ul>
        </div>

        <div style={{ marginTop: '30px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px', fontSize: '16px', color: '#d32f2f' }}>📄 Notas de Crédito Emitidas</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {notas.map(n => (
              <li key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '5px' }}>
                  <strong style={{ color: '#d32f2f', fontSize: '14px' }}>{n.codigoNota}</strong>
                  <span style={{ fontSize: '12px', color: '#999' }}>{new Date(n.fecha).toLocaleString()}</span>
                </div>
                <p style={{ margin: '5px 0', fontSize: '13px' }}>Boleta afectada: <strong>{n.boletaAfectada}</strong> | Cliente: {n.cliente}</p>
                <p style={{ margin: '5px 0', fontSize: '13px' }}>Monto: <strong>S/ {Number(n.monto).toFixed(2)}</strong></p>
                <p style={{ margin: '5px 0', fontSize: '13px', color: '#d32f2f' }}>Motivo: {n.motivo}</p>
              </li>
            ))}
            {notas.length === 0 && <p style={{ color: '#999' }}>No hay notas de crédito.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
}