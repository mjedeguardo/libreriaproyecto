import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  // Estado para detectar si es celular o PC
  const [esCelular, setEsCelular] = useState(window.innerWidth < 768);

  // Escuchar cuando el usuario cambia el tamaño de la ventana
  useEffect(() => {
    const handleResize = () => setEsCelular(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // NUEVA FUNCIÓN: Validar contra el Backend (MySQL)
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: usuario, password })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('sesionLibreria', JSON.stringify(data));
        navigate(data.rol === 'ADMIN' ? '/admin' : '/tienda');
      } else {
        alert('Usuario o contraseña incorrectos');
      }
    } catch (error) {
      alert('Error de conexión con el servidor. ¿Está encendido el backend?');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      width: '100vw', 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      overflow: 'hidden',
      margin: 0,
      padding: 0
    }}>
      
      {/* LADO IZQUIERDO: FORMULARIO OSCURO */}
      <div style={{ 
        flex: 1, 
        backgroundColor: '#121826',
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center',
        padding: esCelular ? '20px' : '40px',
        color: 'white',
        position: 'relative'
      }}>
        
        {/* Los tres puntitos de la ventana */}
        {!esCelular && (
          <div style={{ position: 'absolute', top: '20px', left: '20px', display: 'flex', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ff5f56' }}></div>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ffbd2e' }}></div>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#27c93f' }}></div>
          </div>
        )}

        <div style={{ width: '100%', maxWidth: '350px' }}>
          {/* Logo y Título */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>📚</div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold' }}>Bienvenido de nuevo</h1>
            <p style={{ color: '#a0aabf', fontSize: '14px', marginTop: '10px' }}>
              Inicia sesión para acceder a Librería Zonal
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <div>
              <label style={{ fontSize: '14px', color: '#a0aabf', marginBottom: '5px', display: 'block' }}>Usuario / Correo</label>
              <input 
                type="text" 
                placeholder="Ej: admin o correo@ejemplo.com" 
                value={usuario} 
                onChange={(e) => setUsuario(e.target.value)} 
                style={{ 
                  width: '100%', 
                  padding: '12px 15px', 
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155', 
                  borderRadius: '8px', 
                  color: 'white',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }} 
              />
            </div>

            <div>
              <label style={{ fontSize: '14px', color: '#a0aabf', marginBottom: '5px', display: 'block' }}>Contraseña</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                style={{ 
                  width: '100%', 
                  padding: '12px 15px', 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px', 
                  color: 'white',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }} 
              />
            </div>

            {/* ÚNICO BOTÓN DE INICIAR SESIÓN */}
            <button 
              type="submit" 
              style={{ 
                width: '100%', 
                padding: '12px', 
                backgroundColor: '#3b82f6',
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                fontSize: '16px', 
                fontWeight: 'bold', 
                cursor: 'pointer',
                marginTop: '15px',
                transition: 'background-color 0.2s'
              }}
            >
              Iniciar Sesión
            </button>
          </form>

          {/* ENLACE DE REGISTRO */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ fontSize: '14px', color: '#a0aabf' }}>
              ¿No tienes cuenta?{' '}
              <span 
                onClick={() => navigate('/registro')} 
                style={{ color: '#3b82f6', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Regístrate aquí
              </span>
            </p>
          </div>

          <div style={{ marginTop: '30px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
            <p>Admin: <strong>admin</strong> / 123</p>
          </div>
        </div>
      </div>

      {/* LADO DERECHO: IMAGEN */}
      {!esCelular && (
        <div style={{ 
          flex: 1, 
          backgroundImage: 'url("https://i.ibb.co/B5Rxx7yN/libreria1.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: '40px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.4)' }}></div>

          <div style={{ textAlign: 'center', color: 'white', zIndex: 1 }}>
            <h1 style={{ fontSize: '48px', margin: 0, fontWeight: 'bold' }}>Librería Zonal</h1>
            <p style={{ fontSize: '18px', marginTop: '20px', opacity: 0.8 }}>Tu próximo libro favorito te espera.</p>
          </div>
        </div>
      )}

    </div>
  );
}