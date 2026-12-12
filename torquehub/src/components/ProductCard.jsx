
import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import PartIcon from './PartIcon.jsx'

const currency = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN')}`

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [imageFailed, setImageFailed] = useState(false)

  const imageUrl = product.image_url || product.imageUrl || ''

  return (
    <article className="product-card">
      {product.tag && (
        <span
          className={`product-card__tag tag--${product.tag
            .toLowerCase()
            .replace(' ', '-')}`}
        >
          {product.tag}
        </span>
      )}

      <div className="product-card__art">
        {imageUrl && !imageFailed ? (
          <img
            className="product-card__image"
            src={imageUrl}
            alt={product.name || 'Automotive spare part'}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <PartIcon name={product.icon} size={56} />
        )}
      </div>

      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">{product.name}</h3>

        <div
          className="product-card__rating"
          aria-label={`Rated ${product.rating} out of 5`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.9 6.5 7.1.6-5.4 4.7 1.7 6.9L12 17l-6.3 3.7 1.7-6.9L2 8.1l7.1-.6z" />
          </svg>
          <span>{product.rating}</span>
          <span className="product-card__reviews">
            ({product.reviews})
          </span>
        </div>

        <div className="product-card__footer">
          <div className="product-card__price">
            <span className="price-now">
              {currency(product.price)}
            </span>

            {(product.old_price || product.oldPrice) && (
              <span className="price-old">
                {currency(product.old_price ?? product.oldPrice)}
              </span>
            )}
          </div>

          <button
            className="btn btn--small btn--accent"
            onClick={() => addItem(product)}
          >
            Add
          </button>
        </div>

        <p
          className={`product-card__stock ${
            product.stock < 15 ? 'is-low' : ''
          }`}
        >
          {product.stock < 15
            ? `Only ${product.stock} left`
            : 'In stock'}
        </p>
      </div>
    </article>
  )
}