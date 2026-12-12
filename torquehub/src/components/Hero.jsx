import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'

export default function Hero({ onFind }) {
  const { showToast } = useCart()
  const [vehicle, setVehicle] = useState({ make: '', model: '', year: '' })

  const findParts = (e) => {
    e.preventDefault()
    if (!vehicle.make || !vehicle.model || !vehicle.year) { showToast('Select make, model and year first'); return }
    onFind(vehicle.model)
    showToast(`Showing parts for ${vehicle.make} ${vehicle.model} ${vehicle.year}`)
    document.querySelector('#shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" id="top">
      <div className="hero__grid-bg" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__kicker">Genuine &amp; aftermarket parts, verified fit</p>
          <h1>
            Find the exact part your car is asking for.
          </h1>
          <p className="hero__lead">
            Search by vehicle, brand, or part number and get parts that actually fit —
            cross-checked against 40,000+ vehicle configurations before they ship.
          </p>

          <form className="fit-finder" onSubmit={findParts}>
            <div className="fit-finder__field">
              <label htmlFor="make">Make</label>
              <select id="make" value={vehicle.make} onChange={(e) => setVehicle(v => ({ ...v, make: e.target.value }))}>
                <option value="" disabled>Select make</option>
                <option>Maruti Suzuki</option>
                <option>Hyundai</option>
                <option>Tata</option>
                <option>Mahindra</option>
                <option>Honda</option>
                <option>Toyota</option>
              </select>
            </div>
            <div className="fit-finder__field">
              <label htmlFor="model">Model</label>
              <select id="model" value={vehicle.model} onChange={(e) => setVehicle(v => ({ ...v, model: e.target.value }))}>
                <option value="" disabled>Select model</option>
                <option>Swift</option>
                <option>Creta</option>
                <option>Nexon</option>
                <option>XUV700</option>
                <option>City</option>
              </select>
            </div>
            <div className="fit-finder__field">
              <label htmlFor="year">Year</label>
              <select id="year" value={vehicle.year} onChange={(e) => setVehicle(v => ({ ...v, year: e.target.value }))}>
                <option value="" disabled>Select year</option>
                <option>2024</option>
                <option>2023</option>
                <option>2022</option>
                <option>2021</option>
                <option>2020</option>
              </select>
            </div>
            <button type="submit" className="btn btn--accent fit-finder__submit">
              Find parts
            </button>
          </form>

          <div className="hero__stats">
            <div><strong>18,400+</strong><span>Parts in catalog</span></div>
            <div><strong>4.7 / 5</strong><span>Average fit rating</span></div>
            <div><strong>24 hr</strong><span>Dispatch on 90% orders</span></div>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="part-plate part-plate--1">
            <svg viewBox="0 0 64 64" width="34" height="34">
              <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="2.5" />
              <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>
            <span>Brake Disc — Fits Swift '21</span>
          </div>
          <div className="part-plate part-plate--2">
            <svg viewBox="0 0 64 64" width="34" height="34">
              <path d="M27 12 L37 12 L37 24 L41 24 L41 34 L23 34 L23 24 L27 24 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
            <span>Spark Plug Set — In stock</span>
          </div>
          <div className="part-plate part-plate--3">
            <svg viewBox="0 0 64 64" width="34" height="34">
              <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeWidth="3.5" />
              <circle cx="32" cy="32" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>Alloy Wheel — 6 left</span>
          </div>
          <div className="hero__ring" />
        </div>
      </div>
      <div className="hero__divider" aria-hidden="true" />
    </section>
  )
}
