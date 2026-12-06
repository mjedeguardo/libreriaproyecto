import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Registro() {
  const navigate = useNavigate();
  
  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: '',
    dni: '', // <-- NUEVO
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setNuevoUsuario({ ...nuevoUsuario, [e.target.name]: e.target.value });
  };

  const registrarCliente = async (e) => { // <-- Ahora es async
    e.preventDefault();
    
    if (!nuevoUsuario.nombre || !nuevoUsuario.dni || !nuevoUsuario.email || !nuevoUsuario.password) {
      return alert('Por favor, llena todos los campos.');
    }
    if (nuevoUsuario.password !== nuevoUsuario.confirmPassword) {
      return alert('Las contraseñas no coinciden.');
    }

    try {
      const res = await fetch('http://localhost:3001/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nuevoUsuario.nombre,
          dni: nuevoUsuario.dni,
          email: nuevoUsuario.email.toLowerCase(),
          password: nuevoUsuario.password
        })
      });

      if (res.ok) {
        alert('¡Cuenta creada con éxito! Ahora puedes iniciar sesión como cliente.');
        navigate('/login');
      } else {
        alert('Error al registrar. El correo o DNI ya están en uso.');
      }
    } catch (error) {
      alert('Error de conexión con el servidor.');
    }
  };

  return (
    <div style={{ 
      display: 'flex', height: '100vh', width: '100vw', fontFamily: 'Arial',
      background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
      justifyContent: 'center', alignItems: 'center'
    }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '10px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
        <h2 style={{ textAlign: 'center', color: '#1e3a8a', marginBottom: '10px' }}>📚 Librería Zonal</h2>
        <h3 style={{ textAlign: 'center', color: '#666', marginBottom: '30px', fontWeight: 'normal' }}>Crea tu cuenta de Cliente</h3>
        
        <form onSubmit={registrarCliente} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>Nombre Completo</label>
            <input type="text" name="nombre" placeholder="Ej: Juan Pérez" value={nuevoUsuario.nombre} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>

          {/* NUEVO CAMPO DNI */}
          <div>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>DNI</label>
            <input type="text" name="dni" placeholder="Ej: 12345678" value={nuevoUsuario.dni} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>

          <div>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>Correo Electrónico</label>
            <input type="email" name="email" placeholder="correo@ejemplo.com" value={nuevoUsuario.email} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>
          
          <div>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>Contraseña</label>
            <input type="password" name="password" placeholder="••••••••" value={nuevoUsuario.password} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>

          <div>
            <label style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>Confirmar Contraseña</label>
            <input type="password" name="confirmPassword" placeholder="••••••••" value={nuevoUsuario.confirmPassword} onChange={handleChange} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
          </div>

          <button type="submit" style={{ padding: '12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
            Registrarse como Cliente
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#3b82f6', fontWeight: 'bold', textDecoration: 'none' }}>Inicia Sesión aquí</Link>
        </p>
      </div>
    </div>
  );
}