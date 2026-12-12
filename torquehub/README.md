# TorqueHub — Complete React/Vite Auto Parts Store

This project is a responsive React + Vite storefront for automotive parts.

## Included functionality
- Responsive header/navigation and mobile menu
- Product search by product name, brand, and vehicle model
- Vehicle fit finder (make/model/year)
- Category filtering
- Product sorting by popularity, rating, and price
- Product stock states and quantity limits
- Add to cart, remove, quantity update, clear cart
- Cart persistence with localStorage
- Slide-out cart drawer
- Full checkout modal with:
  - Contact information validation
  - Delivery address + pincode validation
  - Standard / express shipping
  - Free shipping over ₹4,999 on standard delivery
  - Coupon codes: `TORQUE10` and `FIRST500`
  - GST calculation
  - UPI / card / cash-on-delivery payment selection UI
  - Order total calculation
  - Demo order placement
  - Generated order number and confirmation screen
- Responsive checkout layout
- Toast notifications

## Run locally

```bash
npm install
npm run dev
```

The payment UI is intentionally a **demo checkout**. It does not charge real money. For production payments, connect the final step to a payment provider such as Razorpay/Stripe and a backend order API.
