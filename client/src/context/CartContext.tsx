import React, { createContext, useContext, useState, useEffect } from 'react';

interface CartItem {
  flightId: number;
  flight: any;
  passengers: any[];
  selectedSeats: string[];
  ticketClass: 'economy' | 'business';
  selectedServices?: any[];
  totalPrice: number;
}

interface CartContextType {
  cartItems: CartItem[];
  promoCode: string | null;
  discountPercent: number;
  addToCart: (item: CartItem) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  applyPromo: (code: string, discount: number) => void;
  removePromo: () => void;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // =========================
  // LOAD FROM LOCALSTORAGE (FIXED SAFE)
  // =========================
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    const savedPromo = localStorage.getItem('promoCode');
    const savedDiscount = localStorage.getItem('discountPercent');

    // CART
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (err) {
        console.error('Cart parse error:', err);
        setCartItems([]);
      }
    }

    // PROMO CODE SAFE CHECK
    if (
      savedPromo &&
      savedPromo !== 'undefined' &&
      savedPromo !== 'null' &&
      savedPromo.trim() !== ''
    ) {
      setPromoCode(savedPromo);
    } else {
      setPromoCode(null);
    }

    // DISCOUNT SAFE CONVERT
    const discount = Number(savedDiscount);
    setDiscountPercent(isNaN(discount) ? 0 : discount);
  }, []);

  // =========================
  // ADD TO CART
  // =========================
  const addToCart = (item: CartItem) => {
    const newCart = [...cartItems, item];
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  // =========================
  // REMOVE ITEM
  // =========================
  const removeFromCart = (index: number) => {
    const newCart = cartItems.filter((_, i) => i !== index);
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  // =========================
  // CLEAR CART (FULL RESET)
  // =========================
  const clearCart = () => {
    setCartItems([]);
    setPromoCode(null);
    setDiscountPercent(0);

    localStorage.removeItem('cart');
    localStorage.removeItem('promoCode');
    localStorage.removeItem('discountPercent');
  };

  // =========================
  // APPLY PROMO (FIXED SAFE TYPE)
  // =========================
 const applyPromo = (code: string, discount: number) => {
  const percent = discount > 1 ? discount / 100 : discount;

  setPromoCode(code);
  setDiscountPercent(percent);

  localStorage.setItem('promoCode', code);
  localStorage.setItem('discountPercent', percent.toString());
};

  // =========================
  // REMOVE PROMO
  // =========================
  const removePromo = () => {
    setPromoCode(null);
    setDiscountPercent(0);

    localStorage.removeItem('promoCode');
    localStorage.removeItem('discountPercent');
  };

  const cartCount = cartItems.length;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        promoCode,
        discountPercent,
        addToCart,
        removeFromCart,
        clearCart,
        applyPromo,
        removePromo,
        cartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// =========================
// HOOK
// =========================
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};