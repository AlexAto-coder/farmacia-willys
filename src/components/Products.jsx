import { useContext } from 'react';
import { CartContext } from '../context/CartContext';


const products = [
  {
    id: 1,
    name: 'Paracetamol 500 mg',
    category: 'Medicamentos',
    price: 5.50,
    image: 'https://placehold.co/400x300?text=Paracetamol',
  },
  {
    id: 2,
    name: 'Vitamina C',
    category: 'Vitaminas y suplementos',
    price: 18.90,
    image: 'https://placehold.co/400x300?text=Vitamina+C',
  },
  {
    id: 3,
    name: 'Protector solar',
    category: 'Cuidado personal',
    price: 32.00,
    image: 'https://placehold.co/400x300?text=Protector+Solar',
  },
  {
    id: 4,
    name: 'Shampoo para bebé',
    category: 'Bebés y maternidad',
    price: 22.50,
    image: 'https://placehold.co/400x300?text=Shampoo+Bebe',
  },
];

export const Products = () => {

    const { addToCart } = useContext(CartContext);

  return (
    <section className="products">
      <div className="section-heading">
        <span>Nuestro catálogo</span>
        <h2>Productos destacados</h2>
        <p>Descubre algunos de nuestros productos.</p>
      </div>

      <div className="products-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />

            <div className="product-info">
              <span>{product.category}</span>
              <h3>{product.name}</h3>

              <p className="product-price">
                S/ {product.price.toFixed(2)}
              </p>

            <button
                className="product-button"
                onClick={() => {
                    addToCart(product);
                }}
                    >
                Agregar al carrito
            </button>   
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
