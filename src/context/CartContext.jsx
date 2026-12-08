
import { createContext, useState } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Agregar un producto al carrito
  const addToCart = (product) => {
    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

        return [...currentCart, { ...product, quantity: 1 }];
    });
  };

        // Aumentar cantidad
        const increaseQuantity = (id) => {
        setCart((currentCart) =>
            currentCart.map((item) =>
            item.id === id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
        );
        };

        // Disminuir cantidad
        const decreaseQuantity = (id) => {
        setCart((currentCart) =>
            currentCart
            .map((item) =>
                item.id === id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0)
        );
        };

        // Eliminar un producto del carrito
        const removeFromCart = (id) => {
        setCart((currentCart) =>
            currentCart.filter((item) => item.id !== id)
        );
        };

        // Vaciar todo el carrito
        const clearCart = () => {
        setCart([]);
        };

        return (
            <CartContext.Provider
                value={{
                    cart,
                    addToCart,
                    increaseQuantity,
                    decreaseQuantity,
                    removeFromCart,
                    clearCart           
                }}
                >
            {children}
            </CartContext.Provider>
        );
        };
