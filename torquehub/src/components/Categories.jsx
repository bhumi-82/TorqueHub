import { categories } from '../data/products.js'
import PartIcon from './PartIcon.jsx'

export default function Categories({ activeCategory, onSelect }) {
  return (
    <section className="categories" id="categories">
      <div className="container">
        <div className="section-head">
          <h2>Shop by category</h2>
          <p>Eight core systems, every part cross-checked for fitment before it's listed.</p>
        </div>

        <div className="category-grid">
          {categories.map((c) => (
            <button
              key={c.id}
              className={`category-tile ${activeCategory === c.id ? 'is-active' : ''}`}
              onClick={() => onSelect(activeCategory === c.id ? null : c.id)}
            >
              <PartIcon name={c.icon} size={34} />
              <span className="category-tile__name">{c.name}</span>
              <span className="category-tile__count">{c.count} parts</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
