import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false); // Estado para el menú

  const [almacen, setAlmacen] = useState([]);
  const [inventario, setInventario] = useState(() => {
    const guardado = localStorage.getItem('inventarioLibreria');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [busquedaAlmacen, setBusquedaAlmacen] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todos'); 
  const [paginaAlmacen, setPaginaAlmacen] = useState(1);
  const productosAlmacenPorPagina = 6;

  useEffect(() => {
    const guardado = localStorage.getItem('almacenLibreria');
    if (guardado) setAlmacen(JSON.parse(guardado));
  }, []);

  const productosAlmacenFiltrados = almacen.filter(item => {
    const coincideBusqueda = item.nombre.toLowerCase().includes(busquedaAlmacen.toLowerCase());
    const coincideCategoria = filtroCategoria === 'Todos' || item.tipo === filtroCategoria;
    return coincideBusqueda && coincideCategoria;
  });

  const indiceUltimoAlmacen = paginaAlmacen * productosAlmacenPorPagina;
  const indicePrimerAlmacen = indiceUltimoAlmacen - productosAlmacenPorPagina;
  const productosAlmacenPaginados = productosAlmacenFiltrados.slice(indicePrimerAlmacen, indiceUltimoAlmacen);
  const totalPaginasAlmacen = Math.ceil(productosAlmacenFiltrados.length / productosAlmacenPorPagina);

  useEffect(() => {
    setPaginaAlmacen(1);
  }, [busquedaAlmacen, filtroCategoria]); 

  const publicarDesdeCard = (productoAlmacen) => {
    const yaPublicado = inventario.find(p => p.idAlmacen === productoAlmacen.id);
    if (yaPublicado) return alert(`El producto "${productoAlmacen.nombre}" ya está publicado en la tienda.`);

    const precio = prompt(`Ingresa el precio de venta para "${productoAlmacen.nombre}" (S/):`);
    if (!precio || isNaN(precio)) return alert('Precio inválido');

    const cantidad = prompt(`¿Cuántas unidades de "${productoAlmacen.nombre}" deseas publicar? (Stock físico: ${productoAlmacen.stock})`);
    const cantidadNum = parseInt(cantidad);

    if (!cantidadNum || cantidadNum <= 0) return alert('Cantidad inválida');
    if (cantidadNum > productoAlmacen.stock) return alert(`Solo tienes ${productoAlmacen.stock} unidades en el almacén.`);

    const imagenUrl = prompt(`Pega la URL de la imagen para "${productoAlmacen.nombre}" (Opcional):`);

    const productoFormateado = {
      id: Date.now(),
      idAlmacen: productoAlmacen.id,
      tipo: productoAlmacen.tipo,
      nombre: productoAlmacen.nombre,
      precio: parseFloat(precio),
      imagen: imagenUrl || '',
      stock: cantidadNum,
      genero: productoAlmacen.tipo === 'Libro' ? 'Clásico' : '',
      autor: (productoAlmacen.tipo === 'Libro' || productoAlmacen.tipo === 'Comic') ? productoAlmacen.autorMarca : '',
      marca: productoAlmacen.tipo === 'Material' ? productoAlmacen.autorMarca : ''
    };

    const nuevoInventario = [...inventario, productoFormateado];
    setInventario(nuevoInventario);
    localStorage.setItem('inventarioLibreria', JSON.stringify(nuevoInventario));

    const almacenActualizado = almacen.map(item => 
      item.id === productoAlmacen.id ? { ...item, stock: item.stock - cantidadNum } : item
    );
    setAlmacen(almacenActualizado);
    localStorage.setItem('almacenLibreria', JSON.stringify(almacenActualizado));

    alert(`¡"${productoAlmacen.nombre}" publicado en la tienda!`);
  };

  const cambiarImagen = (idProducto) => {
    const nuevaUrl = prompt('Pega la nueva URL de la imagen:');
    if (nuevaUrl === null) return; 
    const inventarioActualizado = inventario.map(p => p.id === idProducto ? { ...p, imagen: nuevaUrl } : p);
    setInventario(inventarioActualizado);
    localStorage.setItem('inventarioLibreria', JSON.stringify(inventarioActualizado));
    alert('¡Imagen actualizada!');
  };

  const eliminarProducto = (id) => {
    if (window.confirm('¿Estás seguro de quitar este producto de la tienda?')) {
      const productoEliminar = inventario.find(p => p.id === id);
      const nuevoInventario = inventario.filter(p => p.id !== id);
      setInventario(nuevoInventario);
      localStorage.setItem('inventarioLibreria', JSON.stringify(nuevoInventario));

      const almacenActualizado = almacen.map(item => 
        item.id === productoEliminar.idAlmacen ? { ...item, stock: item.stock + productoEliminar.stock } : item
      );
      setAlmacen(almacenActualizado);
      localStorage.setItem('almacenLibreria', JSON.stringify(almacenActualizado));
    }
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      
      {/* HEADER RESPONSIVE */}
      <header style={{ backgroundColor: '#2c3e50', color: 'white', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>👑 Panel de Catálogo</h2>
          <button onClick={() => setMenuAbierto(!menuAbierto)} style={{ display: window.innerWidth < 768 ? 'block' : 'none', backgroundColor: 'transparent', color: 'white', border: '2px solid white', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontWeight: 'bold' }}>☰ Menú</button>
        </div>
        
        <div style={{ display: window.innerWidth < 768 && !menuAbierto ? 'none' : 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={() => navigate('/reportes')} style={{ padding: '8px 12px', backgroundColor: '#e65100', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>📊 Reportes</button>
          <button onClick={() => navigate('/almacen')} style={{ padding: '8px 12px', backgroundColor: '#1a237e', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>📦 Almacén</button>
          <button onClick={() => navigate('/tienda')} style={{ padding: '8px 12px', backgroundColor: '#fff', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Ver Tienda</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); localStorage.removeItem('carritoLibreria'); navigate('/login'); }} style={{ padding: '8px 12px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
        
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ color: '#1a237e', fontSize: '20px' }}>📦 Mercadería en Almacén</h2>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
            <input type="text" placeholder="🔍 Buscar..." value={busquedaAlmacen} onChange={(e) => setBusquedaAlmacen(e.target.value)} style={{ padding: '10px', width: '100%', maxWidth: '300px', borderRadius: '5px', border: '1px solid #ccc' }} />
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              <button onClick={() => setFiltroCategoria('Todos')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Todos' ? '#2c3e50' : '#e0e0e0', color: filtroCategoria === 'Todos' ? 'white' : '#333' }}>Todos</button>
              <button onClick={() => setFiltroCategoria('Libro')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Libro' ? '#4a148c' : '#e0e0e0', color: filtroCategoria === 'Libro' ? 'white' : '#333' }}>Libros</button>
              <button onClick={() => setFiltroCategoria('Comic')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Comic' ? '#1976d2' : '#e0e0e0', color: filtroCategoria === 'Comic' ? 'white' : '#333' }}>Cómics</button>
              <button onClick={() => setFiltroCategoria('Material')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', backgroundColor: filtroCategoria === 'Material' ? '#2e7d32' : '#e0e0e0', color: filtroCategoria === 'Material' ? 'white' : '#333' }}>Material</button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {productosAlmacenPaginados.length === 0 ? (
              <p>No hay productos.</p>
            ) : (
              productosAlmacenPaginados.map(prod => (
                <div key={prod.id} style={{ backgroundColor: 'white', padding: '15px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>{prod.nombre}</h3>
                    <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '14px' }}>Tipo: {prod.tipo}</p>
                    {prod.autorMarca && <p style={{ margin: '0 0 5px 0', color: '#1976d2', fontSize: '13px', fontWeight: 'bold' }}>✍️ {prod.autorMarca}</p>}
                    <p style={{ margin: '0 0 5px 0', color: '#d32f2f', fontSize: '14px' }}>Costo: S/ {prod.costoCompra.toFixed(2)}</p>
                    <p style={{ margin: '0 0 15px 0', fontWeight: 'bold', fontSize: '16px' }}>Stock: {prod.stock} uds.</p>
                  </div>
                  <button onClick={() => publicarDesdeCard(prod)} disabled={prod.stock === 0} style={{ padding: '10px', backgroundColor: prod.stock === 0 ? '#ccc' : '#2e7d32', color: 'white', border: 'none', borderRadius: '5px', cursor: prod.stock === 0 ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                    {prod.stock === 0 ? 'Sin Stock' : 'Publicar en Tienda'}
                  </button>
                </div>
              ))
            )}
          </div>

          {totalPaginasAlmacen > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
              {Array.from({ length: totalPaginasAlmacen }, (_, index) => (
                <button key={index + 1} onClick={() => setPaginaAlmacen(index + 1)} style={{ padding: '8px 12px', cursor: 'pointer', backgroundColor: paginaAlmacen === index + 1 ? '#1a237e' : '#e0e0e0', color: paginaAlmacen === index + 1 ? 'white' : '#333', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>{index + 1}</button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 style={{ color: '#2e7d32', fontSize: '20px' }}>🛒 Catálogo en Venta ({inventario.length})</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {inventario.map(p => (
              <div key={p.id} style={{ backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', borderLeft: '5px solid #2e7d32', overflow: 'hidden' }}>
                {p.imagen ? <img src={p.imagen} alt={p.nombre} style={{ width: '100%', height: '120px', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '120px', backgroundColor: '#eee', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#999' }}>Sin imagen</div>}
                <div style={{ padding: '15px' }}>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{p.nombre}</h3>
                  {p.autor && <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666' }}>✍️ {p.autor}</p>}
                  <p style={{ margin: '0 0 5px 0', color: '#2e7d32', fontWeight: 'bold', fontSize: '16px' }}>S/ {p.precio.toFixed(2)}</p>
                  <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '13px' }}>Stock: {p.stock}</p>
                  {p.genero && <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#1976d2', fontWeight: 'bold' }}>📚 {p.genero}</p>}
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button onClick={() => cambiarImagen(p.id)} style={{ flex: 1, padding: '8px', backgroundColor: '#e3f2fd', color: '#1976d2', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '11px' }}>🖼️ Imagen</button>
                    <button onClick={() => eliminarProducto(p.id)} style={{ flex: 1, padding: '8px', backgroundColor: '#ffebee', color: '#d32f2f', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '11px' }}>Quitar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}