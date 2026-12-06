import styles from './ProductCard.module.css';

export default function MaterialCard({ id, nombre, precio, imagen, marca, stock, onAgregar, esAdmin }) {
  const stockNumerico = parseInt(stock);
  const stockFinal = isNaN(stockNumerico) ? 0 : stockNumerico;
  const precioNum = Number(precio);

  return (
    <div className={styles.card}>
      {imagen ? <img src={imagen} alt={nombre} className={styles.cardImage} /> : <div className={`${styles.imagePlaceholder} ${styles.bgMaterial}`}>✏️</div>}
      
      <div className={styles.content}>
        <span className={`${styles.badge} ${styles.badgeMaterial}`}>Útiles</span>
        <h3 className={styles.title}>{nombre}</h3>
        
        {marca && <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666', fontStyle: 'italic' }}>🏷️ Marca: {marca}</p>}
        
        <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: stockFinal > 0 ? '#2e7d32' : '#d32f2f', fontWeight: 'bold' }}>
          {stockFinal > 0 ? `Stock: ${stockFinal}` : 'Agotado'}
        </p>

        <p className={`${styles.price} ${styles.priceMaterial}`}>S/ {precioNum.toFixed(2)}</p>
        
        {esAdmin ? (
          <button disabled className={styles.button} style={{ backgroundColor: '#ccc' }}>Solo vista previa</button>
        ) : (
          <button 
            onClick={() => onAgregar({ id, nombre, precio: precioNum })} 
            className={styles.button}
            disabled={stockFinal === 0}
            style={stockFinal === 0 ? { backgroundColor: '#ccc', cursor: 'not-allowed' } : {}}
          >
            {stockFinal === 0 ? 'Sin Stock' : 'Agregar al carrito'}
          </button>
        )}
      </div>
    </div>
  );
}