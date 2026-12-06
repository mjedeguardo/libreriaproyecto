import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Proveedores() {
  const navigate = useNavigate();
  const [proveedores, setProveedores] = useState([]);
  const [nuevoProv, setNuevoProv] = useState({ nombre: '', ruc: '', telefono: '' });
  const [catalogoProv, setCatalogoProv] = useState([]); 
  const [nuevoProductoCatalogo, setNuevoProductoCatalogo] = useState({ nombre: '', precioCosto: '', autor: '' });
  const [idEditando, setIdEditando] = useState(null);

  // Cargar proveedores del Backend
  const cargarProveedores = () => {
    fetch('http://localhost:3001/proveedores')
      .then(res => res.json())
      .then(data => setProveedores(data));
  };

  useEffect(() => {
    cargarProveedores();
  }, []);

  const handleChange = (e) => setNuevoProv({ ...nuevoProv, [e.target.name]: e.target.value });

  const agregarProductoAlCatalogo = () => {
    if (!nuevoProductoCatalogo.nombre || !nuevoProductoCatalogo.precioCosto) return alert('Llena nombre y precio del producto');
    
    const nuevoCatalogo = [...catalogoProv, { 
      nombre: nuevoProductoCatalogo.nombre, 
      precioCosto: parseFloat(nuevoProductoCatalogo.precioCosto),
      autor: nuevoProductoCatalogo.autor
    }];
    
    setCatalogoProv(nuevoCatalogo); 
    setNuevoProductoCatalogo({ nombre: '', precioCosto: '', autor: '' });
  };

  const eliminarProductoDelCatalogo = (index) => {
    const nuevoCatalogo = catalogoProv.filter((_, i) => i !== index);
    setCatalogoProv(nuevoCatalogo);
  };

  const guardarProveedor = async (e) => {
    e.preventDefault();
    if (!nuevoProv.nombre || !nuevoProv.ruc) return alert('Nombre y RUC son obligatorios');

    const rucDuplicado = proveedores.find(p => p.ruc === nuevoProv.ruc && p.id !== idEditando);
    if (rucDuplicado) return alert(`⚠️ El RUC "${nuevoProv.ruc}" ya está registrado.`);

    if (nuevoProv.telefono.trim() !== '') {
      const telefonoDuplicado = proveedores.find(p => p.telefono === nuevoProv.telefono && p.id !== idEditando);
      if (telefonoDuplicado) return alert(`⚠️ El teléfono "${nuevoProv.telefono}" ya está asociado.`);
    }

    const provFormateado = {
      nombre: nuevoProv.nombre,
      ruc: nuevoProv.ruc,
      telefono: nuevoProv.telefono,
      catalogo: catalogoProv // Enviamos el array directamente, el backend lo maneja
    };

    if (idEditando) {
      await fetch(`http://localhost:3001/proveedores/${idEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(provFormateado)
      });
      alert('Proveedor actualizado');
      setIdEditando(null);
    } else {
      await fetch('http://localhost:3001/proveedores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(provFormateado)
      });
      alert('Proveedor registrado');
    }
    
    setNuevoProv({ nombre: '', ruc: '', telefono: '' });
    setCatalogoProv([]);
    cargarProveedores();
  };

  const editarProveedor = (prov) => {
    setNuevoProv({ nombre: prov.nombre, ruc: prov.ruc, telefono: prov.telefono });
    // VALIDACIÓN: Si ya es un array, lo usamos. Si es string, lo parseamos.
    const catalogoParseado = Array.isArray(prov.catalogo) 
      ? prov.catalogo 
      : (typeof prov.catalogo === 'string' ? JSON.parse(prov.catalogo) : []);
    setCatalogoProv(catalogoParseado);
    setIdEditando(prov.id);
    window.scrollTo(0, 0);
  };

  const eliminarProveedor = async (id) => {
    if (window.confirm('¿Eliminar proveedor?')) {
      await fetch(`http://localhost:3001/proveedores/${id}`, { method: 'DELETE' });
      alert('Proveedor eliminado');
      cargarProveedores();
    }
  };

  return (
    <div style={{ fontFamily: 'Arial', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <header style={{ backgroundColor: '#4a148c', color: 'white', padding: '15px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ margin: 0, fontSize: '20px' }}>🤝 Gestión de Proveedores</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button onClick={() => navigate('/admin')} style={{ padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>Ir a Catálogo</button>
          <button onClick={() => navigate('/compras')} style={{ padding: '8px 15px', cursor: 'pointer', border: 'none', borderRadius: '5px', backgroundColor: '#2e7d32', color: 'white', fontWeight: 'bold' }}>Ir a Compras</button>
          <button onClick={() => { localStorage.removeItem('sesionLibreria'); navigate('/login'); }} style={{ padding: '8px 15px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Salir</button>
        </div>
      </header>

      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '30px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
          <h2>{idEditando ? '✏️ Editar Proveedor' : '➕ Nuevo Proveedor'}</h2>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
            <input type="text" name="nombre" placeholder="Nombre de la empresa" value={nuevoProv.nombre} onChange={handleChange} style={{ padding: '10px', flex: '1 1 200px' }} />
            <input type="text" name="ruc" placeholder="RUC" value={nuevoProv.ruc} onChange={handleChange} style={{ padding: '10px', flex: '1 1 150px' }} />
            <input type="text" name="telefono" placeholder="Teléfono (Opcional)" value={nuevoProv.telefono} onChange={handleChange} style={{ padding: '10px', flex: '1 1 150px' }} />
          </div>

          <div style={{ backgroundColor: '#e3f2fd', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3 style={{ marginTop: 0, color: '#1565c0', fontSize: '16px' }}>📦 Catálogo que ofrece este Proveedor</h3>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
              <input type="text" placeholder="Nombre del libro" value={nuevoProductoCatalogo.nombre} onChange={(e) => setNuevoProductoCatalogo({...nuevoProductoCatalogo, nombre: e.target.value})} style={{ padding: '10px', flex: '2 1 150px' }} />
              <input type="text" placeholder="Autor" value={nuevoProductoCatalogo.autor} onChange={(e) => setNuevoProductoCatalogo({...nuevoProductoCatalogo, autor: e.target.value})} style={{ padding: '10px', flex: '1 1 100px' }} />
              <input type="number" placeholder="Costo (S/)" value={nuevoProductoCatalogo.precioCosto} onChange={(e) => setNuevoProductoCatalogo({...nuevoProductoCatalogo, precioCosto: e.target.value})} style={{ padding: '10px', flex: '1 1 80px' }} />
              <button type="button" onClick={agregarProductoAlCatalogo} style={{ padding: '10px 15px', backgroundColor: '#1976d2', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', flex: '1 1 100%' }}>Añadir Producto</button>
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {catalogoProv.map((prod, index) => (
                <li key={index} style={{ backgroundColor: 'white', padding: '8px 12px', borderRadius: '5px', marginBottom: '5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>{prod.nombre}</strong> - Costo: S/ {Number(prod.precioCosto).toFixed(2)}</span>
                  <button type="button" onClick={() => eliminarProductoDelCatalogo(index)} style={{ backgroundColor: '#ffebee', color: '#d32f2f', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer' }}>🗑️</button>
                </li>
              ))}
              {catalogoProv.length === 0 && <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>Aún no has agregado productos.</p>}
            </ul>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button onClick={guardarProveedor} style={{ flex: '1 1 200px', padding: '12px', backgroundColor: idEditando ? '#ff9800' : '#4a148c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              {idEditando ? 'Guardar Cambios' : 'Registrar Proveedor'}
            </button>
            {idEditando && <button type="button" onClick={() => { setNuevoProv({ nombre: '', ruc: '', telefono: '' }); setCatalogoProv([]); setIdEditando(null); }} style={{ flex: '1 1 100px', padding: '12px', backgroundColor: '#e0e0e0', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>}
          </div>
        </div>

        <h2>📋 Lista de Proveedores ({proveedores.length})</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {proveedores.map(p => {
            // VALIDACIÓN: Si el catálogo ya es un array, lo usamos. Si es string, lo parseamos.
            const cat = Array.isArray(p.catalogo) 
              ? p.catalogo 
              : (typeof p.catalogo === 'string' ? JSON.parse(p.catalogo) : []);
              
            return (
              <li key={p.id} style={{ backgroundColor: 'white', padding: '15px', marginBottom: '10px', border: '1px solid #ccc', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <strong>{p.nombre}</strong> <br/>
                  <span style={{ fontSize: '13px', color: '#666' }}>RUC: {p.ruc} | Tel: {p.telefono || 'N/A'}</span> <br/>
                  {cat.length > 0 && (
                    <div style={{ marginTop: '5px' }}>
                      <span style={{ fontSize: '12px', color: '#1976d2', fontWeight: 'bold' }}>📦 Catálogo: </span>
                      {cat.map((c, i) => (
                        <span key={i} style={{ fontSize: '12px', color: '#555', marginRight: '5px' }}>
                          {c.nombre} (S/ {Number(c.precioCosto).toFixed(2)}),
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button onClick={() => editarProveedor(p)} style={{ padding: '5px 10px', backgroundColor: '#fbc02d', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Editar</button>
                  <button onClick={() => eliminarProveedor(p.id)} style={{ padding: '5px 10px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Eliminar</button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}