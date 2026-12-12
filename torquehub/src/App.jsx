
import { useState } from 'react'
import { CartProvider, useCart } from './context/CartContext.jsx'

import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Categories from './components/Categories.jsx'
import Products from './components/Products.jsx'
import WhyUs from './components/WhyUs.jsx'
import Brands from './components/Brands.jsx'
import Testimonials from './components/Testimonials.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Checkout from './components/Checkout.jsx'

import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminProducts from './pages/AdminProducts.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('torquehub-user') || 'null')
  } catch {
    return null
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState(null)
  const [user, setUser] = useState(getSavedUser)
  const [authPage, setAuthPage] = useState('login')
  const [query, setQuery] = useState('')

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser)
    localStorage.setItem('torquehub-user', JSON.stringify(loggedInUser))
  }

  const handleLogout = () => {
    localStorage.removeItem('torquehub-token')
    localStorage.removeItem('torquehub-user')
    setUser(null)
    window.location.assign('/')
  }

  // Admin side
  if (user?.role === 'admin') {
    const params = new URLSearchParams(window.location.search)
    const isProductsPage = params.get('admin') === 'products'

    
return (
  <div style={{ minHeight: '100vh', position: 'relative' }}>
    {isProductsPage ? (
      <AdminProducts />
    ) : (
      <AdminDashboard onLogout={handleLogout} />
    )}

    {/* <button
      type="button"
      onClick={handleLogout}
      style={{
        position: 'fixed',
        top: '20px',
        right: '24px',
        zIndex: 999999,
        display: 'block',
        backgroundColor: '#111827',
        color: '#ffffff',
        border: '2px solid #ffffff',
        borderRadius: '10px',
        padding: '14px 24px',
        fontSize: '16px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      Logout
    </button> */}
  </div>
);


  }

  // Public website + customer side
  return (
    <CartProvider>
    <CustomerSite
      user={user}
      authPage={authPage}
      setAuthPage={setAuthPage}
      onLoginSuccess={handleLoginSuccess}
      onLogout={handleLogout}
      query={query}
      setQuery={setQuery}
      activeCategory={activeCategory}
      setActiveCategory={setActiveCategory}
    />
    </CartProvider>
  )
}

function CustomerSite({
  user,
  authPage,
  setAuthPage,
  onLoginSuccess,
  onLogout,
  query,
  setQuery,
  activeCategory,
  setActiveCategory,
}) {
  const { checkoutOpen } = useCart()

  // Ask guests to log in when they start checkout.
  if (checkoutOpen && !user) {
    if (authPage === 'register') {
      return (
        <Register
          onLoginClick={() => setAuthPage('login')}
          onRegistered={() => setAuthPage('login')}
        />
      )
    }

    return (
      <Login
        onRegisterClick={() => setAuthPage('register')}
        onLoginSuccess={onLoginSuccess}
      />
    )
  }

  return (
    <>
      <Header query={query} setQuery={setQuery} />
      <Hero />
      <Categories
        activeCategory={activeCategory}
        onSelect={setActiveCategory}
      />

      <Products
        query={query}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />
      <WhyUs />
      <Brands />
      <Testimonials />
      <Footer />

      <CartDrawer />
      <Checkout />

      {user && (
        <button
          type="button"
          onClick={onLogout}
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            background: '#111827',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '11px 18px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 5px 20px rgba(0,0,0,0.12)',
          }}
        >
          Logout
        </button>
      )}
    </>
  )
}

