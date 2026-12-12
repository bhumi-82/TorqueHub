const features = [
  {
    title: 'Fitment-checked catalog',
    body: "Every listing is matched against your vehicle's make, model, and year before it reaches your cart — no guessing, no returns.",
  },
  {
    title: 'Real-time stock',
    body: 'Warehouse counts update live, so what you see on the shelf is what ships within the hour.',
  },
  {
    title: 'Mechanic-reviewed brands',
    body: 'We only list brands that pass torque, tolerance, and material checks from our in-house technicians.',
  },
  {
    title: '30-day fit guarantee',
    body: "Wrong fit, our fault. Free return pickup and refund within 30 days, no questions about mileage.",
  },
]

export default function WhyUs() {
  return (
    <section className="why-us" id="why-us">
      <div className="container why-us__inner">
        <div className="section-head section-head--left why-us__head">
          <h2>Built for people who fix things themselves</h2>
          <p>
            TorqueHub started as a parts counter for a three-bay garage. The catalog grew;
            the standards for what we're willing to sell didn't change.
          </p>
        </div>
        <div className="why-us__grid">
          {features.map((f, i) => (
            <div className="why-us__card" key={f.title}>
              <span className="why-us__index">{String(i + 1).padStart(2, '0')}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
