import { brands } from '../data/products.js'

export default function Brands() {
  const row = [...brands, ...brands]
  return (
    <section className="brands" aria-label="Brands we carry">
      <div className="brands__track">
        {row.map((b, i) => (
          <span className="brands__item" key={`${b}-${i}`}>{b}</span>
        ))}
      </div>
    </section>
  )
}
