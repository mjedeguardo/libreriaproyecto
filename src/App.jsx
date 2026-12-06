import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Tienda from './pages/Tienda';
import Dashboard from './pages/Dashboard';
import Almacen from './pages/Almacen';
import Proveedores from './pages/Proveedores';
import Compras from './pages/Compras';
import Reportes from './pages/Reportes'; 
import Registro from './pages/Registro';

// Componente para proteger rutas
function RutaProtegida({ children, rolRequerido }) {
  const sesionStr = localStorage.getItem('sesionLibreria');
  const sesion = sesionStr ? JSON.parse(sesionStr) : null;

  if (!sesion) return <Navigate to="/login" />;
  if (rolRequerido && sesion.rol !== rolRequerido) return <Navigate to="/tienda" />;

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {}
        <Route path="/registro" element={<Registro />} />

        <Route path="/tienda" element={
          <RutaProtegida><Tienda /></RutaProtegida>
        } />
        
        <Route path="/admin" element={
          <RutaProtegida rolRequerido="ADMIN"><Dashboard /></RutaProtegida>
        } />

        <Route path="/almacen" element={
          <RutaProtegida rolRequerido="ADMIN"><Almacen /></RutaProtegida>
        } />

        <Route path="/proveedores" element={
          <RutaProtegida rolRequerido="ADMIN"><Proveedores /></RutaProtegida>
        } />
        
        <Route path="/compras" element={
          <RutaProtegida rolRequerido="ADMIN"><Compras /></RutaProtegida>
        } />

        <Route path="/reportes" element={
          <RutaProtegida rolRequerido="ADMIN"><Reportes /></RutaProtegida>
        } />

        {/* Ruta comodín SIEMPRE al final */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}