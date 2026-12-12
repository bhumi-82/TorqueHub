
import { useEffect, useMemo, useState } from 'react'
import { getProducts, getCategories } from '../api.js'
import ProductCard from './ProductCard.jsx'

const sorters = {
  popular: (a, b) => b.reviews - a.reviews,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
}

export default function Products({
  activeCategory,
  onSelectCategory,
  query = '',
}) {
  // console.log('Search query:', query)
  // console.log('Total products:', products.length)
  // console.log('Filtered products:', filtered.length)
  const [sort, setSort] = useState('popular')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch products and categories from MySQL API
  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ])

        if (!cancelled) {
          setProducts(productData)
          setCategories(categoryData)
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load products:', err)
          setError(
            'Unable to load products. Please check whether the backend server is running.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  // Filter and sort products
  
const filtered = useMemo(() => {
  const q = String(query ?? '').trim().toLowerCase()

  return products
    .filter((p) =>
      activeCategory
        ? String(p.category ?? '').toLowerCase() ===
          String(activeCategory).toLowerCase()
        : true
    )
    .filter((p) => {
      if (!q) return true

      const name = String(p.name ?? '').toLowerCase()
      const brand = String(p.brand ?? '').toLowerCase()
      const sku = String(p.sku ?? '').toLowerCase()

      return (
        name.includes(q) ||
        brand.includes(q) ||
        sku.includes(q)
      )
    })
    .sort(sorters[sort])
}, [products, activeCategory, query, sort])

  return (
    <section className="shop" id="shop">
      <div className="container">
        <div className="shop__header">
          <div className="section-head section-head--left">
            <h2>
              {query
                ? `Results for "${query}"`
                : 'Featured parts'}
            </h2>

            <p>
              {loading
                ? 'Loading products...'
                : `${filtered.length} part${filtered.length !== 1 ? 's' : ''} available`}
            </p>
          </div>

          <div className="shop__controls">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="popular">Most popular</option>
              <option value="rating">Top rated</option>
              <option value="price-asc">
                Price: low to high
              </option>
              <option value="price-desc">
                Price: high to low
              </option>
            </select>
          </div>
        </div>

        <div className="chip-row">
          <button
            className={`chip ${!activeCategory ? 'is-active' : ''}`}
            onClick={() => onSelectCategory(null)}
          >
            All
          </button>

          {categories.map((c) => (
            <button
              key={c.id}
              className={`chip ${
                activeCategory === c.id ? 'is-active' : ''
              }`}
              onClick={() => onSelectCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading products from database...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p>{error}</p>
            <button
              className="btn btn--ghost"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : filtered.length > 0 ? (
          <div className="product-grid">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No parts match that search.</p>

            <button
              className="btn btn--ghost"
              onClick={() => {
                onSelectCategory(null)
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  )
}