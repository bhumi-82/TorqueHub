import { useState } from 'react'

const reviews = [
  {
    quote: "Ordered a turbo assembly at 11pm, it fit perfectly, and the fitment checker actually flagged a bracket I would've missed.",
    name: 'Rohit Vashisht',
    role: 'Independent mechanic, Pune',
  },
  {
    quote: "I've stopped calling three shops before I order. TorqueHub's stock counter has never once been wrong for me.",
    name: 'Anaya Kulkarni',
    role: 'Fleet maintenance lead',
  },
  {
    quote: 'Returned a mirror assembly that didn\u2019t match my trim — pickup was arranged the same day, refund two days later.',
    name: 'Devraj Singh',
    role: 'Weekend restorer',
  },
]

export default function Testimonials() {
  const [active, setActive] = useState(0)
  const review = reviews[active]

  return (
    <section className="testimonials" id="reviews">
      <div className="container testimonials__inner">
        <div className="section-head">
          <h2>From the bay floor</h2>
        </div>

        <blockquote className="testimonial-card">
          <svg className="testimonial-card__mark" width="32" height="24" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true">
            <path d="M0 24V14.4Q0 7.2 4 3.6Q8 0 13.6 0V5.6Q10.4 5.6 8.4 7.6Q6.4 9.6 6.4 12.8H12.8V24H0ZM19.2 24V14.4Q19.2 7.2 23.2 3.6Q27.2 0 32 0V5.6Q28.8 5.6 26.8 7.6Q24.8 9.6 24.8 12.8H31.2V24H19.2Z" />
          </svg>
          <p>{review.quote}</p>
          <footer>
            <strong>{review.name}</strong>
            <span>{review.role}</span>
          </footer>
        </blockquote>

        <div className="testimonial-dots" role="tablist" aria-label="Choose a review">
          {reviews.map((r, i) => (
            <button
              key={r.name}
              className={`testimonial-dots__dot ${active === i ? 'is-active' : ''}`}
              onClick={() => setActive(i)}
              role="tab"
              aria-selected={active === i}
              aria-label={`Review from ${r.name}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
