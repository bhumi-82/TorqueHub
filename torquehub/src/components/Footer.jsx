import { useState } from 'react'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <>
      <section className="cta">
        <div className="container cta__inner">
          <div>
            <h2>Get restock alerts before the shelf empties</h2>
            <p>One email a week — new arrivals, price drops, and parts back in stock.</p>
          </div>
          <form className="cta__form" onSubmit={onSubmit}>
            <input
              type="email"
              required
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />
            <button type="submit" className="btn btn--light">Subscribe</button>
          </form>
          {subscribed && <p className="cta__confirm">You're on the list — first alert lands next Monday.</p>}
        </div>
      </section>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <span className="brand__name">Torque<em>Hub</em></span>
            <p>Auto parts, matched to your car — not the other way around.</p>
          </div>

          <div className="site-footer__col">
            <h4>Shop</h4>
            <a href="#categories">Categories</a>
            <a href="#shop">All parts</a>
            <a href="#why-us">Why TorqueHub</a>
          </div>
          <div className="site-footer__col">
            <h4>Support</h4>
            <a href="#">Track an order</a>
            <a href="#">Returns &amp; fit guarantee</a>
            <a href="#">Contact us</a>
          </div>
          <div className="site-footer__col">
            <h4>Company</h4>
            <a href="#">About</a>
            <a href="#">Careers</a>
            <a href="#">Sell on TorqueHub</a>
          </div>
        </div>
        <div className="container site-footer__bottom">
          <span>© {new Date().getFullYear()} TorqueHub. All rights reserved.</span>
        </div>
      </footer>
    </>
  )
}
