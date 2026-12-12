
import React, { useCallback, useEffect, useState } from 'react';

const API = 'http://localhost:5000/api';

const emptyProduct = {
  sku: '',
  name: '',
  brand: '',
  category: 'brakes',
  price: '',
  old_price: '',
  rating: '4.5',
  reviews: '0',
  stock: '0',
  icon: 'disc',
  tag: '',
  active: true,
};

const categories = [
  'body',
  'brakes',
  'electrical',
  'engine',
  'filters',
  'lighting',
  'suspension',
];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API}/admin/products`);

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || `Could not load products (${response.status}).`
        );
      }

      setProducts(
        Array.isArray(data)
          ? data
          : data.products || data.data || []
      );
    } catch (err) {
      setError(err.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyProduct);
    setEditingId(null);
  };

  const editProduct = (product) => {
    setEditingId(product.id);

    setForm({
      sku: product.sku ?? '',
      name: product.name ?? '',
      brand: product.brand ?? '',
      category: product.category ?? 'brakes',
      price: product.price ?? '',
      old_price: product.old_price ?? '',
      rating: product.rating ?? '4.5',
      reviews: product.reviews ?? '0',
      stock: product.stock ?? '0',
      icon: product.icon ?? 'disc',
      tag: product.tag ?? '',
      active: Number(product.active) === 1 || product.active === true,
    });

    setMessage('');
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category.toLowerCase(),
        price: Number(form.price),
        old_price: form.old_price === '' ? null : Number(form.old_price),
        rating: Number(form.rating),
        reviews: Number(form.reviews),
        stock: Number(form.stock),
        icon: form.icon.trim() || 'disc',
        tag: form.tag.trim(),
        active: form.active ? 1 : 0,
      };

      if (!payload.sku || !payload.name || !payload.brand) {
        throw new Error('SKU, product name and brand are required.');
      }

      if (
        !Number.isFinite(payload.price) ||
        payload.price < 0 ||
        !Number.isFinite(payload.stock) ||
        payload.stock < 0
      ) {
        throw new Error('Enter a valid price and stock quantity.');
      }

      const url = editingId
        ? `${API}/admin/products/${editingId}`
        : `${API}/admin/products`;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || `Could not save product (${response.status}).`
        );
      }

      setMessage(editingId ? 'Product updated successfully.' : 'Product added successfully.');
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    try {
      const response = await fetch(
        `${API}/admin/products/${product.id}`,
        { method: 'DELETE' }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || `Could not delete product (${response.status}).`
        );
      }

      setMessage('Product deleted successfully.');
      await loadProducts();
    } catch (err) {
      setError(err.message || 'Could not delete product.');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 12px',
    border: '1px solid #374151',
    borderRadius: '7px',
    background: '#111318',
    color: '#f9fafb',
    boxSizing: 'border-box',
    marginTop: '7px',
  };

  const labelStyle = {
    display: 'block',
    color: '#d1d5db',
    fontSize: '14px',
    marginBottom: '15px',
  };

  const buttonStyle = {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: 600,
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#111318',
        color: '#f9fafb',
        padding: '28px',
        boxSizing: 'border-box',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '25px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '30px' }}>Manage Products</h1>
          <p style={{ color: '#9ca3af' }}>TorqueHub product inventory</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            style={{ ...buttonStyle, background: '#273449', color: '#fff' }}
            onClick={() => window.location.assign('/?admin')}
          >
            ← Dashboard
          </button>

          <button
            style={{ ...buttonStyle, background: '#273449', color: '#fff' }}
            onClick={loadProducts}
          >
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div
          style={{
            background: '#3b171b',
            color: '#fecaca',
            padding: '14px',
            borderRadius: '8px',
            marginBottom: '18px',
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          style={{
            background: '#123524',
            color: '#bbf7d0',
            padding: '14px',
            borderRadius: '8px',
            marginBottom: '18px',
          }}
        >
          {message}
        </div>
      )}

      <section
        style={{
          background: '#1b202b',
          border: '1px solid #303746',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '30px',
        }}
      >
        <h2 style={{ marginTop: 0 }}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>

        <form onSubmit={saveProduct}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '0 18px',
            }}
          >
            <label style={labelStyle}>
              SKU *
              <input
                style={inputStyle}
                name="sku"
                value={form.sku}
                onChange={updateField}
                placeholder="TH-BRAKE-001"
                required
              />
            </label>

            <label style={labelStyle}>
              Product Name *
              <input
                style={inputStyle}
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="Premium Brake Pads"
                required
              />
            </label>

            <label style={labelStyle}>
              Brand *
              <input
                style={inputStyle}
                name="brand"
                value={form.brand}
                onChange={updateField}
                placeholder="Brembo"
                required
              />
            </label>

            <label style={labelStyle}>
              Category
              <select
                style={inputStyle}
                name="category"
                value={form.category}
                onChange={updateField}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label style={labelStyle}>
              Price (₹) *
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.01"
                name="price"
                value={form.price}
                onChange={updateField}
                required
              />
            </label>

            <label style={labelStyle}>
              Old Price (₹)
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.01"
                name="old_price"
                value={form.old_price}
                onChange={updateField}
              />
            </label>

            <label style={labelStyle}>
              Rating
              <input
                style={inputStyle}
                type="number"
                min="0"
                max="5"
                step="0.1"
                name="rating"
                value={form.rating}
                onChange={updateField}
              />
            </label>

            <label style={labelStyle}>
              Reviews
              <input
                style={inputStyle}
                type="number"
                min="0"
                name="reviews"
                value={form.reviews}
                onChange={updateField}
              />
            </label>

            <label style={labelStyle}>
              Stock
              <input
                style={inputStyle}
                type="number"
                min="0"
                name="stock"
                value={form.stock}
                onChange={updateField}
                required
              />
            </label>

            <label style={labelStyle}>
              Product Icon
              <input
                style={inputStyle}
                name="icon"
                value={form.icon}
                onChange={updateField}
                placeholder="disc"
              />
            </label>

            <label style={labelStyle}>
              Tag
              <input
                style={inputStyle}
                name="tag"
                value={form.tag}
                onChange={updateField}
                placeholder="New / Bestseller"
              />
            </label>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              marginBottom: '20px',
              color: '#d1d5db',
            }}
          >
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={updateField}
            />
            Product active / visible
          </label>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                ...buttonStyle,
                background: '#0d9488',
                color: '#fff',
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            <button
              type="button"
              onClick={resetForm}
              style={{
                ...buttonStyle,
                background: '#374151',
                color: '#fff',
              }}
            >
              Clear Form
            </button>
          </div>
        </form>
      </section>

      <section
        style={{
          background: '#1b202b',
          border: '1px solid #303746',
          borderRadius: '12px',
          padding: '24px',
        }}
      >
        <h2 style={{ marginTop: 0 }}>
          All Products ({products.length})
        </h2>

        {loading ? (
          <p style={{ color: '#9ca3af' }}>Loading products...</p>
        ) : products.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>No products found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                minWidth: '850px',
                borderCollapse: 'collapse',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr style={{ color: '#9ca3af' }}>
                  {[
                    'ID',
                    'SKU',
                    'Product',
                    'Brand',
                    'Category',
                    'Price',
                    'Stock',
                    'Status',
                    'Actions',
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: '12px',
                        borderBottom: '1px solid #374151',
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td style={{ padding: '12px' }}>{product.id}</td>
                    <td style={{ padding: '12px' }}>{product.sku}</td>
                    <td style={{ padding: '12px' }}>{product.name}</td>
                    <td style={{ padding: '12px' }}>{product.brand}</td>
                    <td style={{ padding: '12px' }}>{product.category}</td>
                    <td style={{ padding: '12px' }}>
                      {formatPrice(product.price)}
                    </td>
                    <td style={{ padding: '12px' }}>{product.stock}</td>
                    <td style={{ padding: '12px' }}>
                      {Number(product.active) === 1 || product.active === true
                        ? 'Active'
                        : 'Inactive'}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => editProduct(product)}
                          style={{
                            ...buttonStyle,
                            background: '#1d4ed8',
                            color: '#fff',
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(product)}
                          style={{
                            ...buttonStyle,
                            background: '#b91c1c',
                            color: '#fff',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}