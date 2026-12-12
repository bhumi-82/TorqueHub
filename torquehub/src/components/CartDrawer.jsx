import { useEffect } from 'react'
import { useCart } from '../context/CartContext.jsx'

const currency = (n) => `₹${n.toLocaleString('en-IN')}`

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeItem, subtotal, clearCart, setCheckoutOpen } = useCart()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setIsOpen])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  }, [isOpen])

  return (
    <>
      <div className={`drawer-scrim ${isOpen ? 'is-visible' : ''}`} onClick={() => setIsOpen(false)} />
      <aside className={`cart-drawer ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
        <div className="cart-drawer__head">
          <h2>Your cart</h2>
          <button className="icon-btn" onClick={() => setIsOpen(false)} aria-label="Close cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <p>Your cart is empty.</p>
            <button className="btn btn--ghost" onClick={() => setIsOpen(false)}>Browse parts</button>
          </div>
        ) : (
          <>
            <ul className="cart-drawer__list">
              {items.map((item) => (
                <li key={item.id} className="cart-line">
                  <div className="cart-line__info">
                    <p className="cart-line__name">{item.name}</p>
                    <p className="cart-line__brand">{item.brand}</p>
                    <button className="cart-line__remove" onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                  <div className="cart-line__controls">
                    <div className="qty-stepper">
                      <button onClick={() => updateQty(item.id, item.qty - 1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)} aria-label={`Increase ${item.name} quantity`}>+</button>
                    </div>
                    <span className="cart-line__price">{currency(item.price * item.qty)}</span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="cart-drawer__summary">
              <div className="cart-drawer__row">
                <span>Subtotal</span>
                <strong>{currency(subtotal)}</strong>
              </div>
              <p className="cart-drawer__note">Shipping and taxes calculated at checkout.</p>
              <button className="btn btn--accent btn--full" onClick={() => { setIsOpen(false); setCheckoutOpen(true) }}>Checkout</button>
              <button className="btn btn--ghost btn--full" onClick={clearCart}>Clear cart</button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
