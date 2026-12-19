
import { NavLink } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export const Navbar = () => {

    const { cart } = useContext(CartContext);

        const totalProducts = cart.reduce(
        (total, item) => total + item.quantity, 0
        );

        
  return (
    <nav className="navbar">
      <h1 className="logo">Farmacia Willy's</h1>

      <div className="nav-links">
        <NavLink to="/">Inicio</NavLink>
        <NavLink to="/productos">Productos</NavLink>
        <NavLink to="/nosotros">Nosotros</NavLink>
        <NavLink to="/contacto">Contacto</NavLink>
        <NavLink to="/login">Administración</NavLink>
        <NavLink to="/carrito" className="cart-count">
            🛒 Carrito ({totalProducts})
        </NavLink>
      </div>
    </nav>
  );
};
