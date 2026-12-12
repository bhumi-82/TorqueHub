import { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('torquehub-cart') || '[]') } catch { return [] }
  })
  const [isOpen, setIsOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => localStorage.setItem('torquehub-cart', JSON.stringify(items)), [items])

  const showToast = useCallback((message) => {
    setToast(message)
    window.clearTimeout(showToast._t)
    showToast._t = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const addItem = useCallback((product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        if (existing.qty >= product.stock) return prev
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { ...product, qty: 1 }]
    })
    showToast(`${product.name} added to cart`)
  }, [showToast])

  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const updateQty = useCallback((id, qty) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, qty: Math.min(Math.max(qty, 0), i.stock) } : i).filter(i => i.qty > 0)), [])
  const clearCart = useCallback(() => setItems([]), [])
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.qty * i.price, 0), [items])

  const value = { items, count, subtotal, isOpen, setIsOpen, checkoutOpen, setCheckoutOpen, addItem, removeItem, updateQty, clearCart, toast, showToast }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
