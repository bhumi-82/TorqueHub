import { useMemo, useState } from 'react'
import { useCart } from '../context/CartContext.jsx'

const currency = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`
const initialForm = { name: '', email: '', phone: '', address: '', city: '', state: 'Gujarat', pincode: '' }

export default function Checkout() {
  const { items, subtotal, checkoutOpen, setCheckoutOpen, clearCart, showToast } = useCart()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(initialForm)
  const [shipping, setShipping] = useState('standard')
  const [payment, setPayment] = useState('upi')
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(0)
  const [couponMsg, setCouponMsg] = useState('')
  const [placed, setPlaced] = useState(false)
  const [orderNo, setOrderNo] = useState('')
  const [submitting, setSubmitting] = useState(false)
const [orderError, setOrderError] = useState('')

  const shippingCost = shipping === 'express' ? 149 : subtotal >= 4999 ? 0 : 99
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + shippingCost + tax

  const update = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
  const validContact = form.name && form.email.includes('@') && form.phone.length >= 10
  const validAddress = form.address && form.city && /^\d{6}$/.test(form.pincode)

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase()
    if (code === 'TORQUE10' && subtotal >= 1999) { setDiscount(Math.min(Math.round(subtotal * 0.10), 1000)); setCouponMsg('10% discount applied.') }
    else if (code === 'FIRST500' && subtotal >= 2999) { setDiscount(500); setCouponMsg('₹500 discount applied.') }
    else { setDiscount(0); setCouponMsg('Invalid code or minimum order not met.') }
  }



const placeOrder = async () => {
  if (submitting || items.length === 0) return;

  setSubmitting(true);
  setOrderError('');

  try {
    const response = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer_name: form.name.trim(),
        customer_email: form.email.trim(),
        customer_phone: form.phone,
        shipping_address: form.address,
        city: form.city,
        state: form.state,
        postal_code: form.pincode,
        payment_method: payment,
        shipping_method: shipping,
        discount: discount,
        coupon: discount > 0 ? coupon.trim().toUpperCase() : null,

        items: items.map((item) => ({
          id: item.id,
          quantity: Number(item.qty),
        })),

        subtotal: subtotal,
        shipping: shippingCost,
        tax: tax,
        total: total,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to place order.');
    }

    setOrderNo(data.orderNumber);
    setPlaced(true);
    clearCart();
    showToast('Order placed successfully');
  } catch (error) {
    setOrderError(
      error.message || 'Something went wrong. Please try again.'
    );
  } finally {
    setSubmitting(false);
  }
};



  const canContinue = step === 1 ? validContact : step === 2 ? validAddress : Boolean(payment)

  if (!checkoutOpen) return null

  return (
    <div className="checkout-overlay" role="dialog" aria-modal="true" aria-label="Checkout">
      <div className="checkout-shell">
        <div className="checkout-head">
          <div>
            <p className="hero__kicker">Secure checkout</p>
            <h2>{placed ? 'Order confirmed' : 'Complete your order'}</h2>
          </div>
          <button className="icon-btn" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout">×</button>
        </div>

        {placed ? (
          <div className="order-success">
            <div className="success-icon">✓</div>
            <h3>Thanks, {form.name.split(' ')[0] || 'there'}!</h3>
            <p>Your TorqueHub order <strong>#{orderNo}</strong> has been placed.</p>
            <p className="muted">A confirmation has been prepared for {form.email || 'your email address'}.</p>
            <div className="success-card">
              <span>Estimated delivery</span><strong>3–5 business days</strong>
            </div>
            <button className="btn btn--accent" onClick={() => setCheckoutOpen(false)}>Continue shopping</button>
          </div>
        ) : (
          <>
            <div className="checkout-steps">
              {['Contact', 'Delivery', 'Payment'].map((label, i) => <div key={label} className={`checkout-step ${step === i + 1 ? 'active' : ''} ${step > i + 1 ? 'done' : ''}`}><span>{i + 1}</span>{label}</div>)}
            </div>
            <div className="checkout-grid">
              <section className="checkout-form">
                {step === 1 && <>
                  <h3>Contact information</h3>
                  <p className="muted">We'll use these details for order updates.</p>
                  <div className="form-grid">
                    <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Your full name" /></label>
                    <label>Phone<input name="phone" value={form.phone} onChange={update} placeholder="10-digit mobile number" inputMode="numeric" /></label>
                    <label className="span-2">Email<input name="email" value={form.email} onChange={update} placeholder="you@example.com" type="email" /></label>
                  </div>
                </>}

                {step === 2 && <>
                  <h3>Delivery address</h3>
                  <p className="muted">Where should we deliver your parts?</p>
                  <div className="form-grid">
                    <label className="span-2">Address<input name="address" value={form.address} onChange={update} placeholder="House / flat, street, area" /></label>
                    <label>City<input name="city" value={form.city} onChange={update} placeholder="City" /></label>
                    <label>State<select name="state" value={form.state} onChange={update}><option>Gujarat</option><option>Maharashtra</option><option>Rajasthan</option><option>Delhi</option><option>Karnataka</option><option>Other</option></select></label>
                    <label>Pincode<input name="pincode" value={form.pincode} onChange={update} placeholder="6-digit pincode" inputMode="numeric" /></label>
                  </div>
                  <div className="shipping-options">
                    <button className={shipping === 'standard' ? 'selected' : ''} onClick={() => setShipping('standard')}><span><strong>Standard delivery</strong><small>3–5 business days</small></span><b>{shippingCost === 0 ? 'FREE' : '₹99'}</b></button>
                    <button className={shipping === 'express' ? 'selected' : ''} onClick={() => setShipping('express')}><span><strong>Express delivery</strong><small>1–2 business days</small></span><b>₹149</b></button>
                  </div>
                </>}

                {step === 3 && <>
                  <h3>Payment method</h3>
                  <p className="muted">Demo checkout — no real payment is charged.</p>
                  <div className="payment-options">
                    {['upi', 'card', 'cod'].map((p) => <button key={p} className={payment === p ? 'selected' : ''} onClick={() => setPayment(p)}><strong>{p === 'upi' ? 'UPI' : p === 'card' ? 'Credit / Debit Card' : 'Cash on Delivery'}</strong><span>{p === 'upi' ? 'Google Pay, PhonePe, Paytm' : p === 'card' ? 'Visa, Mastercard, RuPay' : 'Pay when your order arrives'}</span></button>)}
                  </div>
                  {payment === 'upi' && <div className="fake-payment"><label>UPI ID<input placeholder="name@upi" /></label></div>}
                  {payment === 'card' && <div className="form-grid fake-payment"><label className="span-2">Card number<input placeholder="1234 5678 9012 3456" /></label><label>Expiry<input placeholder="MM/YY" /></label><label>CVV<input placeholder="•••" /></label></div>}
                </>}

                <div className="checkout-actions">
                  {orderError && (<p style={{ color: '#dc2626', marginBottom: '12px' }}>{orderError}</p>)}
                  {step > 1 && <button className="btn btn--ghost" onClick={() => setStep(step - 1)}>Back</button>}
                  {step < 3 ? <button className="btn btn--accent" disabled={!canContinue} onClick={() => setStep(step + 1)}>Continue</button> : <button className="btn btn--accent" disabled={!canContinue || submitting || items.length === 0} onClick={placeOrder}>{submitting ? 'Placing order...' : `Place order · ${currency(total)}`}</button>}
                </div>
              </section>

              <aside className="order-summary">
                <h3>Order summary</h3>
                <div className="summary-items">{items.map(i => <div key={i.id}><span>{i.name} × {i.qty}</span><b>{currency(i.price * i.qty)}</b></div>)}</div>
                <div className="coupon-box"><input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code"/><button onClick={applyCoupon}>Apply</button><small>{couponMsg || 'Try TORQUE10 or FIRST500'}</small></div>
                <div className="summary-total"><div><span>Subtotal</span><b>{currency(subtotal)}</b></div><div><span>Discount</span><b>− {currency(discount)}</b></div><div><span>Shipping</span><b>{shippingCost === 0 ? 'FREE' : currency(shippingCost)}</b></div><div><span>GST (18%)</span><b>{currency(tax)}</b></div><div className="grand"><span>Total</span><b>{currency(total)}</b></div></div>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
