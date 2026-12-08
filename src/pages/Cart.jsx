
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { NavLink } from 'react-router-dom';

export const Cart = () => {
  const {
  cart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart
        } = useContext(CartContext);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <section className="cart-page">
      <h2>Mi carrito de compras</h2>

      {cart.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <>
          {cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />

              <div>
                <h3>{item.name}</h3>
               <div className="quantity-controls">
                    <button onClick={() => decreaseQuantity(item.id)}>
                        −
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => increaseQuantity(item.id)}>
                        +
                    </button>
                </div>

                <p>Precio: S/ {item.price.toFixed(2)}</p>
                <p>
                  Subtotal: S/ {(item.price * item.quantity).toFixed(2)}
                </p>

                <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.id)}
                    >
                    Eliminar producto
                </button>
              </div>
            </article>
          ))}

          <h3>Total: S/ {total.toFixed(2)}</h3>
            <NavLink to="/checkout" className="checkout-button">
                Continuar con la compra
            </NavLink>
          <button
                className="clear-cart-button"
                onClick={clearCart}
                >
                Vaciar carrito
          </button>
        </>
      )}
    </section>
  );
};
