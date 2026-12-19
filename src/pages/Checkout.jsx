
import { useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { supabase } from '../lib/supabase';

export const Checkout = () => {
  const { cart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    reference: ''
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

const handleSubmit = async (e) => {
  e.preventDefault();

  const { data, error } = await supabase
    .from('pedidos')
    .insert([
      {
        customer_name: customer.name,
        customer_email: customer.email,
        customer_phone: customer.phone,
        customer_address: customer.address,
        customer_reference: customer.reference,
        products: cart,
        total: total
      }
    ]);
   
  if (error) {
    console.error('Error al registrar el pedido:', error);
    alert('No se pudo registrar tu pedido. Inténtalo nuevamente.');
    return;
  }

  console.log('Pedido guardado:', data);

  clearCart();
  alert('¡Tu pedido ha sido registrado correctamente!');
  navigate('/');
};

  if (cart.length === 0) {
    return (
      <section className="checkout-page">
        <h2>Tu carrito está vacío</h2>
        <button onClick={() => navigate('/')}>
          Volver a la tienda
        </button>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <h2>Finalizar compra</h2>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <label>Nombre completo</label>
        <input
          type="text"
          placeholder="Ingresa tu nombre"
          value={customer.name}
          onChange={(e) =>
            setCustomer({ ...customer, name: e.target.value })
          }
          required
        />

        <label>Correo electrónico</label>
        <input
          type="email"
          placeholder="Ingresa tu email"
          value={customer.email}
          onChange={(e) =>
            setCustomer({ ...customer, email: e.target.value })
          }
          required
        />

        <label>Teléfono</label>
        <input
          type="tel"
          placeholder="Tu número de celular"
          pattern="[0-9]{9}"
          maxLength="9"
          value={customer.phone}
          onChange={(e) =>
            setCustomer({ ...customer, phone: e.target.value })
          }
          required
        />

        <label>Dirección de entrega</label>
        <input
          type="text"
          placeholder="Ingresa tu dirección"
          value={customer.address}
          onChange={(e) =>
            setCustomer({ ...customer, address: e.target.value })
          }
          required
        />

        <label>Referencia de entrega</label>
        <textarea
          placeholder="Referencia de tu domicilio"
          value={customer.reference}
          onChange={(e) =>
            setCustomer({ ...customer, reference: e.target.value })
          }
          required
        />


        <div className="checkout-summary">
          <h3>Resumen de tu pedido</h3>

          {cart.map((item) => (
            <div className="checkout-summary-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>
                  Cantidad: {item.quantity} × S/ {item.price.toFixed(2)}
                </p>
              </div>

              <strong>
                S/ {(item.price * item.quantity).toFixed(2)}
              </strong>
            </div>
          ))}
        </div>


        <h3>Total a pagar: S/ {total.toFixed(2)}</h3>

        <button type="submit">
          Confirmar pedido
        </button>
      </form>
    </section>
  );
};
