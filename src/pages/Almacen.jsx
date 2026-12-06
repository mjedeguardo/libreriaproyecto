import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Almacen() {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [inventarioFisico, setInventarioFisico] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 6;

  const cargarAlmacen = () => {
    fetch('http://localhost:3001/almacen').then(res => res.json()).then(data => setInventarioFisico(data));
  };

  useEffect(() => {
    cargarAlmacen();
  }, []);

  const itemsFiltrados = inventarioFisico.filter(item => {
    const coincideBusqueda = item.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = filtroCategoria === 'Todos' || item.tipo === filtroCategoria;
    return coincideBusqueda && coincideCategoria;
  });

  const indiceUltimo = paginaActual * itemsPorPagina;
  const indicePrimer = indiceUltimo - itemsPorPagina;
  const itemsPaginados = itemsFiltrados.slice(indicePrimer, indiceUltimo);
  const totalPaginas = Math.ceil(itemsFiltrados.length / itemsPorPagina);

  useEffect(() => { setPaginaActual(1); }, [busqueda, filtroCategoria]);

  const eliminarItem = async (id) => {
    if (window.confirm('¿Eliminar este producto del almacén?')) {
      await fetch(`http://localhost:3001/almacen/${id}`, { method: 'DELETE' });
      alert('Producto eliminado del almacén');
      cargarAlmacen();
    }
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <header style={{ backgroundColor: '#1a237e', color: 'white', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>📦 Almacén Central</h2>
          <button onClick={() => setMenuAbierto(!menuAbierto)} style={{ display: window.innerWidth < 768 ? 'block' : 'none', backgroundColor: 'transparent', color: 'white', border: '2px solid white', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold' }}>☰ Menú</button>
        </div>
        <div style={{ display: window.innerWidth < 768 && !menuAbierto ? 'none' : 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={() => navigate('/admin')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '13px' }}>Ir a Catálogo</button>
          <button onClick={() => navigate('/proveedores')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#4a148c', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Proveedores</button>
          <button onClick={() => navigate('/compras')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#2e7d32', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Compras</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); localStorage.removeItem('carritoLibreria'); navigate('/login'); }} style={{ padding: '8px 12px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '22px' }}>📋 Inventario Físico</h2>
          <button onClick={() => navigate('/compras')} style={{ padding: '10px 15px', backgroundColor: '#2e7d32', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>🛒 Ir a Comprar más Stock</button>
        </div>

        <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>Para agregar más unidades, realiza una compra a un proveedor.</p>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginBottom: '20px' }}>
          <input type="text" placeholder="🔍 Buscar producto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ padding: '12px', width: '100%', maxWidth: '300px', borderRadius: '5px', border: '1px solid #ccc' }} />
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            <button onClick={() => setFiltroCategoria('Todos')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Todos' ? '#1a237e' : '#e0e0e0', color: filtroCategoria === 'Todos' ? 'white' : '#333' }}>Todos</button>
            <button onClick={() => setFiltroCategoria('Libro')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Libro' ? '#4a148c' : '#e0e0e0', color: filtroCategoria === 'Libro' ? 'white' : '#333' }}>Libros</button>
            <button onClick={() => setFiltroCategoria('Comic')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Comic' ? '#1976d2' : '#e0e0e0', color: filtroCategoria === 'Comic' ? 'white' : '#333' }}>Cómics</button>
            <button onClick={() => setFiltroCategoria('Material')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Material' ? '#2e7d32' : '#e0e0e0', color: filtroCategoria === 'Material' ? 'white' : '#333' }}>Material</button>
          </div>
        </div>

        <ul style={{ listStyle: 'none', padding: 0 }}>
          {itemsPaginados.map(p => (
            <li key={p.id} style={{ backgroundColor: 'white', padding: '15px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div style={{ flex: '1 1 200px' }}>
                <strong style={{ fontSize: '16px' }}>{p.nombre}</strong> <span style={{ color: '#666', fontSize: '13px' }}>({p.tipo})</span> <br/>
                {p.autorMarca && <span style={{ fontSize: '13px', color: '#1976d2', fontWeight: 'bold' }}>✍️ {p.autorMarca} </span>} <br/>
                {/* CONVERSIÓN A NÚMERO */}
                <span style={{ color: '#d32f2f', fontSize: '13px' }}>Costo de compra: S/ {Number(p.costoCompra).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                  <strong style={{ fontSize: '18px', color: p.stock > 0 ? '#2e7d32' : '#d32f2f' }}>{p.stock} uds.</strong> <br/>
                  <span style={{ fontSize: '11px', color: '#666' }}>Disponibles</span>
                </div>
                <button onClick={() => eliminarItem(p.id)} style={{ padding: '8px 12px', backgroundColor: '#ffebee', color: '#d32f2f', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>🗑️ Eliminar</button>
              </div>
            </li>
          ))}
        </ul>

        {totalPaginas > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
            {Array.from({ length: totalPaginas }, (_, index) => (
              <button key={index + 1} onClick={() => setPaginaActual(index + 1)} style={{ padding: '8px 12px', cursor: 'pointer', backgroundColor: paginaActual === index + 1 ? '#1a237e' : '#e0e0e0', color: paginaActual === index + 1 ? 'white' : '#333', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>{index + 1}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}