import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import toast from 'react-hot-toast';
import { toyService } from '../services/toyService';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'playwonder_cart';

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountPercent, setDiscountPercent] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const addToCart = useCallback((toy) => {
    if (!toy || toy.stockQuantity <= 0) {
      toast.error('This toy is currently out of stock');
      return;
    }
    setCart((prev) => {
      const exists = prev.find((item) => item.id === toy.id);
      if (exists) {
        toast.success(`Increased ${toy.name} quantity in Toy Box!`);
        return prev.map((item) =>
          item.id === toy.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      toast.success(`Added ${toy.name} to Toy Box!`);
      return [...prev, { ...toy, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((toyId) => {
    setCart((prev) => prev.filter((item) => item.id !== toyId));
    toast('Item removed from Toy Box', { icon: '🗑️' });
  }, []);

  const updateQuantity = useCallback((toyId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === toyId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponCode('');
    setDiscountPercent(0);
  }, []);

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'FIXED') {
        return Math.min(cartSubtotal, Math.round(Number(appliedCoupon.discountValue)));
      }
      return Math.round(cartSubtotal * (Number(appliedCoupon.discountValue) / 100));
    }
    return Math.round(cartSubtotal * (discountPercent / 100));
  }, [cartSubtotal, appliedCoupon, discountPercent]);

  const finalCartTotal = Math.max(0, cartSubtotal - discountAmount);

  const applyCoupon = useCallback(async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      toast.error('Please enter a coupon code');
      return;
    }
    try {
      const res = await toyService.validateCoupon(code, cartSubtotal);
      if (res.success && res.data) {
        setAppliedCoupon(res.data);
        setDiscountPercent(
          res.data.discountType === 'PERCENTAGE' ? Number(res.data.discountValue) : 0
        );
        toast.success(`${res.data.code} applied!`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid or expired coupon code. Try PLAY10');
    }
  }, [couponCode, cartSubtotal]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        couponCode,
        setCouponCode,
        appliedCoupon,
        applyCoupon,
        cartSubtotal,
        discountAmount,
        finalCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
