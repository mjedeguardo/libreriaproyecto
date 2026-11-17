import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Almacen() {
  const navigate = useNavigate();
  
  // Estado para el menú en celular
  const [menuAbierto, setMenuAbierto] = useState(false);

  const [nuevoItem, setNuevoItem] = useState({
    nombre: '',
    tipo: 'Libro',
    costoCompra: '',
    stock: 0,
    autorMarca: ''
  });
  
  const [idEditando, setIdEditando] = useState(null);

  const [inventarioFisico, setInventarioFisico] = useState(() => {
    const guardado = localStorage.getItem('almacenLibreria');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 6;

  useEffect(() => {
    localStorage.setItem('almacenLibreria', JSON.stringify(inventarioFisico));
  }, [inventarioFisico]);

  const handleChange = (e) => {
    setNuevoItem({ ...nuevoItem, [e.target.name]: e.target.value });
  };

  const guardarItem = (e) => {
    e.preventDefault();
    if (!nuevoItem.nombre || !nuevoItem.costoCompra) return alert('Llena los campos obligatorios');

    const nombreLimpio = nuevoItem.nombre.trim().toLowerCase();
    
    const existeDuplicado = inventarioFisico.find(
      item => item.nombre.trim().toLowerCase() === nombreLimpio && item.id !== idEditando
    );

    if (existeDuplicado) {
      return alert(`⚠️ El producto "${nuevoItem.nombre}" ya está registrado en el almacén.`);
    }

    const itemFormateado = {
      id: idEditando ? idEditando : Date.now(),
      nombre: nuevoItem.nombre.trim(),
      tipo: nuevoItem.tipo,
      costoCompra: parseFloat(nuevoItem.costoCompra),
      stock: parseInt(nuevoItem.stock) || 0,
      autorMarca: nuevoItem.autorMarca || ''
    };

    if (idEditando) {
      const nuevoInventario = inventarioFisico.map(item => 
        item.id === idEditando ? itemFormateado : item
      );
      setInventarioFisico(nuevoInventario);
      alert('¡Producto actualizado!');
      setIdEditando(null);
    } else {
      setInventarioFisico([...inventarioFisico, itemFormateado]);
      alert('¡Producto registrado!');
    }

    setNuevoItem({ nombre: '', tipo: 'Libro', costoCompra: '', stock: 0, autorMarca: '' });
  };

  const editarItem = (item) => {
    setNuevoItem({
      nombre: item.nombre,
      tipo: item.tipo,
      costoCompra: item.costoCompra.toString(),
      stock: item.stock,
      autorMarca: item.autorMarca || ''
    });
    setIdEditando(item.id);
    window.scrollTo(0, 0);
  };

  const eliminarItem = (id) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      const nuevoInventario = inventarioFisico.filter(item => item.id !== id);
      setInventarioFisico(nuevoInventario);
    }
  };

  const itemsFiltrados = inventarioFisico.filter(item => {
    const coincideBusqueda = item.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = filtroCategoria === 'Todos' || item.tipo === filtroCategoria;
    return coincideBusqueda && coincideCategoria;
  });

  const indiceUltimo = paginaActual * itemsPorPagina;
  const indicePrimer = indiceUltimo - itemsPorPagina;
  const itemsPaginados = itemsFiltrados.slice(indicePrimer, indiceUltimo);
  const totalPaginas = Math.ceil(itemsFiltrados.length / itemsPorPagina);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtroCategoria]);

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      
      {/* HEADER CON MENÚ DESPLEGABLE */}
      <header style={{ 
        backgroundColor: '#1a237e', 
        color: 'white', 
        padding: '15px', 
        display: 'flex', 
        flexDirection: 'column', // Apila el título y el menú
        gap: '10px'
      }}>
        {/* Fila superior: Título y Botón de menú */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>📦 Almacén Central</h2>
          
          {/* Botón de menú hamburguesa (solo visible en celular) */}
          <button 
            onClick={() => setMenuAbierto(!menuAbierto)}
            style={{ 
              display: window.innerWidth < 768 ? 'block' : 'none', 
              backgroundColor: 'transparent', 
              color: 'white', 
              border: '2px solid white', 
              borderRadius: '5px', 
              padding: '5px 10px', 
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            ☰ Menú
          </button>
        </div>

        {/* Menú de botones (se oculta en celular si no está abierto) */}
        <div style={{ 
          display: window.innerWidth < 768 && !menuAbierto ? 'none' : 'flex', 
          flexWrap: 'wrap', 
          gap: '8px',
          justifyContent: 'flex-start'
        }}>
          <button onClick={() => navigate('/admin')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '13px' }}>Ir a Catálogo</button>
          <button onClick={() => navigate('/proveedores')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#4a148c', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Proveedores</button>
          <button onClick={() => navigate('/compras')} style={{ padding: '8px 12px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#2e7d32', color: 'white', fontWeight: 'bold', fontSize: '13px' }}>Compras</button>
          <button onClick={() => { 
            localStorage.removeItem('sesionLibreria'); 
            localStorage.removeItem('carritoLibreria'); 
            navigate('/login'); 
          }} style={{ padding: '8px 12px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
            Salir
          </button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        {/* FORMULARIO */}
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h2 style={{ fontSize: '20px' }}>{idEditando ? '✏️ Editar Mercadería' : '➕ Registrar Entrada'}</h2>
          
          <form onSubmit={guardarItem} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="text" name="nombre" placeholder="Nombre del producto" value={nuevoItem.nombre} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} />
            
            <select name="tipo" value={nuevoItem.tipo} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }}>
              <option value="Libro">Libro</option>
              <option value="Comic">Cómic</option>
              <option value="Material">Material Escolar</option>
            </select>

            <input type="text" name="autorMarca" placeholder={nuevoItem.tipo === 'Material' ? "Marca" : "Autor"} value={nuevoItem.autorMarca} onChange={handleChange} style={{ padding: '12px', backgroundColor: '#f0f4c3', border: '1px solid #ccc', borderRadius: '5px' }} />
            <input type="number" name="costoCompra" placeholder="Costo de compra (S/)" value={nuevoItem.costoCompra} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} />
            <input type="number" name="stock" placeholder="Cantidad que ingresa" value={nuevoItem.stock} onChange={handleChange} style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} />

            <button type="submit" style={{ padding: '15px', backgroundColor: idEditando ? '#ff9800' : '#1a237e', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }}>
              {idEditando ? 'Guardar Cambios' : 'Registrar en Almacén'}
            </button>

            {idEditando && (
              <button type="button" onClick={() => { setNuevoItem({ nombre: '', tipo: 'Libro', costoCompra: '', stock: 0, autorMarca: '' }); setIdEditando(null); }} style={{ padding: '15px', backgroundColor: '#e0e0e0', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
            )}
          </form>
        </div>

        {/* LISTA E INVENTARIO */}
        <h2 style={{ fontSize: '20px' }}>📋 Inventario ({itemsFiltrados.length})</h2>
        
        <input type="text" placeholder="🔍 Buscar producto..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ padding: '12px', width: '100%', borderRadius: '5px', border: '1px solid #ccc', marginBottom: '15px' }} />
        
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <button onClick={() => setFiltroCategoria('Todos')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: filtroCategoria === 'Todos' ? '#1a237e' : '#e0e0e0', color: filtroCategoria === 'Todos' ? 'white' : '#333' }}>Todos</button>
          <button onClick={() => setFiltroCategoria('Libro')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: filtroCategoria === 'Libro' ? '#4a148c' : '#e0e0e0', color: filtroCategoria === 'Libro' ? 'white' : '#333' }}>Libros</button>
          <button onClick={() => setFiltroCategoria('Comic')} style={{ padding: '8px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: filtroCategoria === 'Comic' ? '#1976d2' : '#e0e0e0', color: filtroCategoria === 'Comic' ? 'white' : '#333' }}>Cómics</button>
        </div>

        <ul style={{ listStyle: 'none', padding: 0 }}>
          {itemsPaginados.map(p => (
            <li key={p.id} style={{ backgroundColor: 'white', padding: '15px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <strong>{p.nombre}</strong> ({p.tipo}) <br/>
                {p.autorMarca && <span style={{ fontSize: '13px', color: '#1976d2' }}>✍️ {p.autorMarca} </span>} <br/>
                <span style={{ color: '#d32f2f' }}>Costo: S/ {p.costoCompra.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <strong>{p.stock} uds.</strong>
                <button onClick={() => editarItem(p)} style={{ padding: '5px 10px', backgroundColor: '#fbc02d', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Editar</button>
                <button onClick={() => eliminarItem(p.id)} style={{ padding: '5px 10px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>X</button>
              </div>
            </li>
          ))}
        </ul>

        {totalPaginas > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px' }}>
            {Array.from({ length: totalPaginas }, (_, index) => (
              <button key={index + 1} onClick={() => setPaginaActual(index + 1)} style={{ padding: '8px 12px', cursor: 'pointer', backgroundColor: paginaActual === index + 1 ? '#1a237e' : '#e0e0e0', color: paginaActual === index + 1 ? 'white' : '#333', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>{index + 1}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}