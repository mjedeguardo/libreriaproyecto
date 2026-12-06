export function crearSesion(usuario, password) {
  // 1. Validar al Administrador (Credenciales Fijas)
  if (usuario === 'admin' && password === '123') {
    return { usuario: 'Administrador', rol: 'ADMIN', token: 'abc-123' };
  } 
  
  // 2. Validar a los Clientes Registrados (desde localStorage)
  const clientesGuardados = localStorage.getItem('clientesLibreria');
  if (clientesGuardados) {
    const clientes = JSON.parse(clientesGuardados);
    
    const clienteEncontrado = clientes.find(
      c => c.email === usuario.toLowerCase() && c.password === password
    );

    if (clienteEncontrado) {
      return { 
        usuario: clienteEncontrado.nombre, 
        rol: 'CLIENTE', 
        token: 'cli-' + clienteEncontrado.id 
      };
    }
  }

  // 3. Si no coincide con nada, error
  return null;
}