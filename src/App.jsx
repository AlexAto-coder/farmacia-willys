
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Categories } from './components/Categories';
import { Products } from './components/Products';
import { CartProvider } from './context/CartContext';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Admin } from './admin/Admin';
import { Login } from './admin/Login';
import { Nosotros } from './pages/Nosotros';
import { Contacto } from './pages/Contacto';

import './App.css';

import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <CartProvider>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <Categories />
              <Products />
            </>
          }
        />
        <Route path="/productos" element={<Products />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
      </Routes>
    </CartProvider>
  );
}

export default App;
