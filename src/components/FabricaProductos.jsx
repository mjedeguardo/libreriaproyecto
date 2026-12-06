import LibroCard from './LibroCard';
import ComicCard from './ComicCard';
import MaterialCard from './MaterialCard';

export default function FabricaProductos({ id, tipo, nombre, precio, imagen, autor, marca, genero, stock, onAgregar, esAdmin }) {
  // VALIDACIÓN: Si el tipo viene vacío o undefined, intentamos adivinarlo o mostramos un mensaje
  const tipoProducto = tipo ? tipo.trim() : '';

  if (!tipoProducto) {
    return (
      <div style={{ border: '1px solid #fbc02d', padding: '15px', borderRadius: '8px', backgroundColor: '#fff9c4', textAlign: 'center' }}>
        <p style={{ margin: 0, color: '#f57f17', fontWeight: 'bold' }}>⚠️ Producto sin tipo definido</p>
        <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>"{nombre}" no tiene tipo. Edítalo en el Almacén.</p>
      </div>
    );
  }

  switch (tipoProducto) {
    case 'Libro': 
      return <LibroCard id={id} nombre={nombre} precio={precio} imagen={imagen} autor={autor} genero={genero} stock={stock} onAgregar={onAgregar} esAdmin={esAdmin} />;
      
    case 'Comic': 
      return <ComicCard id={id} nombre={nombre} precio={precio} imagen={imagen} autor={autor} stock={stock} onAgregar={onAgregar} esAdmin={esAdmin} />;
      
    case 'Material': 
      return <MaterialCard id={id} nombre={nombre} precio={precio} imagen={imagen} marca={marca} stock={stock} onAgregar={onAgregar} esAdmin={esAdmin} />;
      
    default: 
      return (
        <div style={{ border: '1px solid #fbc02d', padding: '15px', borderRadius: '8px', backgroundColor: '#fff9c4', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#f57f17', fontWeight: 'bold' }}>⚠️ Producto no reconocido</p>
          <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>Tipo recibido: "{tipoProducto}"</p>
          <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>Producto: "{nombre}"</p>
        </div>
      );
  }
}