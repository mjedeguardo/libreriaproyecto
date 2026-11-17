import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Reportes() {
  const navigate = useNavigate();
  
  const [ventas, setVentas] = useState([]);
  const [almacen, setAlmacen] = useState([]);
  const [compras, setCompras] = useState([]);

  useEffect(() => {
    const vGuardadas = localStorage.getItem('ventasLibreria');
    if (vGuardadas) setVentas(JSON.parse(vGuardadas));

    const aGuardados = localStorage.getItem('almacenLibreria');
    if (aGuardados) setAlmacen(JSON.parse(aGuardados));

    const cGuardadas = localStorage.getItem('historialCompras');
    if (cGuardadas) setCompras(JSON.parse(cGuardadas));
  }, []);

  // 1. CÁLCULOS FINANCIEROS
  const totalIngresos = ventas.reduce((suma, v) => suma + v.total, 0);
  const totalCompras = compras.reduce((suma, c) => suma + c.total, 0);
  const gananciaNeta = totalIngresos - totalCompras;

  // 2. TOP 3 PRODUCTOS MÁS VENDIDOS
  const conteoProductos = {};
  ventas.forEach(venta => {
    venta.items.forEach(item => {
      conteoProductos[item.nombre] = (conteoProductos[item.nombre] || 0) + item.cantidad;
    });
  });
  const topProductos = Object.entries(conteoProductos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // 3. ALERTA DE STOCK BAJO (menos de 5 unidades)
  const stockBajo = almacen.filter(p => p.stock < 5);

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <header style={{ backgroundColor: '#2c3e50', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📊 Reportes y Estadísticas</h2>
        <div>
          <button onClick={() => navigate('/admin')} style={{ marginRight: '10px', padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>Ir a Catálogo</button>
          <button onClick={() => navigate('/compras')} style={{ marginRight: '10px', padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#2e7d32', color: 'white', fontWeight: 'bold' }}>Ir a Compras</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); navigate('/login'); }} style={{ padding: '8px 15px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* TARJETAS DE RESUMEN */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '30px' }}>
          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #1976d2' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>INGRESOS TOTALES (VENTAS)</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1976d2' }}>S/ {totalIngresos.toFixed(2)}</p>
          </div>

          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #d32f2f' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>GASTOS EN COMPRAS</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#d32f2f' }}>S/ {totalCompras.toFixed(2)}</p>
          </div>

          <div style={{ flex: 1, minWidth: '200px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderTop: '5px solid #2e7d32' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>GANANCIA NETA</h3>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: gananciaNeta >= 0 ? '#2e7d32' : '#d32f2f' }}>
              S/ {gananciaNeta.toFixed(2)}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          
          {/* TOP PRODUCTOS */}
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>🏆 Top 3 Libros más vendidos</h3>
            {topProductos.length === 0 ? (
              <p style={{ color: '#999' }}>Aún no hay ventas registradas.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {topProductos.map(([nombre, cantidad], index) => (
                  <li key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <span><strong>{index + 1}.</strong> {nombre}</span>
                    <span style={{ fontWeight: 'bold', color: '#1976d2' }}>{cantidad} uds.</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ALERTA DE STOCK BAJO */}
          <div style={{ flex: 1, minWidth: '300px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#d32f2f' }}>⚠️ Alerta: Stock Bajo (Menos de 5)</h3>
            {stockBajo.length === 0 ? (
              <p style={{ color: '#999' }}>Todo tu inventario está saludable.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {stockBajo.map(p => (
                  <li key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <span>{p.nombre}</span>
                    <span style={{ fontWeight: 'bold', color: '#d32f2f' }}>{p.stock} uds. restantes</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>

        {/* HISTORIAL DE VENTAS */}
        <div style={{ marginTop: '30px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>🧾 Historial de Ventas Recientes</h3>
          {ventas.length === 0 ? (
            <p style={{ color: '#999' }}>Aún no hay ventas registradas.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {[...ventas].reverse().slice(0, 5).map(v => (
                <li key={v.id} style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <strong style={{ color: '#2e7d32' }}>Cliente: {v.cliente}</strong>
                    <span style={{ fontSize: '12px', color: '#999' }}>{v.fecha}</span>
                  </div>
                  <span style={{ fontSize: '14px' }}>Total: <strong>S/ {v.total.toFixed(2)}</strong></span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}