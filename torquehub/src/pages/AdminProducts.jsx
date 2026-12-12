import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    sku: "",
    name: "",
    brand: "",
    category: "",
    price: "",
    old_price: "",
    rating: "0",
    reviews: "0",
    stock: "0",
    icon: "🔧",
    tag: "",
    active: 1,
  };

  const [form, setForm] = useState(emptyForm);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/products`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products"
        );
      }

      setProducts(
        Array.isArray(data)
          ? data
          : data.products || []
      );
    } catch (err) {
      console.error(err);
      setError(
        err.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const startEdit = (product) => {
    setEditingId(product.id);

    setForm({
      sku: product.sku || "",
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "",
      price: product.price ?? "",
      old_price: product.old_price ?? "",
      rating: product.rating ?? "0",
      reviews: product.reviews ?? "0",
      stock: product.stock ?? "0",
      icon: product.icon || "🔧",
      tag: product.tag || "",
      active: product.active ? 1 : 0,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      if (!form.sku || !form.name || !form.price) {
        setError(
          "SKU, product name and price are required."
        );
        return;
      }

      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        old_price:
          form.old_price === ""
            ? null
            : Number(form.old_price),
        rating: Number(form.rating || 0),
        reviews: Number(form.reviews || 0),
        stock: Number(form.stock || 0),
        icon: form.icon || "🔧",
        tag: form.tag.trim(),
        active: Number(form.active),
      };

      const url = editingId
        ? `${API_URL}/admin/products/${editingId}`
        : `${API_URL}/admin/products`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Failed to ${
              editingId ? "update" : "create"
            } product`
        );
      }

      alert(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      cancelEdit();
      await loadProducts();
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Something went wrong."
      );
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/admin/products/${product.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to deactivate product"
        );
      }

      alert("Product deactivated successfully!");

      await loadProducts();
    } catch (err) {
      console.error(err);

      alert(
        err.message ||
          "Unable to deactivate product."
      );
    }
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <h2>Loading Products...</h2>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            TorqueHub Products
          </h1>

          <p style={styles.subtitle}>
            Add, edit and manage your products
          </p>
        </div>

        <div style={styles.actions}>
          <a
            href="/?admin"
            style={styles.backButton}
          >
            ← Dashboard
          </a>

          {/* <button
            onClick={loadProducts}
            style={styles.refreshButton}
          >
            Refresh
          </button> */}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {/* Product Form */}
      <div style={styles.formCard}>
        <h2 style={styles.sectionTitle}>
          {editingId
            ? "Edit Product"
            : "Add New Product"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={styles.formGrid}>
            <Input
              label="SKU *"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="TH-BRAKE-001"
            />

            <Input
              label="Product Name *"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Premium Brake Pads"
            />

            <Input
              label="Brand"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Brembo"
            />

            <Input
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="Brakes"
            />

            <Input
              label="Price *"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              placeholder="2500"
            />

            <Input
              label="Old Price"
              name="old_price"
              type="number"
              value={form.old_price}
              onChange={handleChange}
              placeholder="3000"
            />

            <Input
              label="Rating"
              name="rating"
              type="number"
              step="0.1"
              value={form.rating}
              onChange={handleChange}
              placeholder="4.5"
            />

            <Input
              label="Reviews"
              name="reviews"
              type="number"
              value={form.reviews}
              onChange={handleChange}
              placeholder="120"
            />

            <Input
              label="Stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              placeholder="25"
            />

            <Input
              label="Icon"
              name="icon"
              value={form.icon}
              onChange={handleChange}
              placeholder="🔧"
            />

            <Input
              label="Tag"
              name="tag"
              value={form.tag}
              onChange={handleChange}
              placeholder="New"
            />

            <div style={styles.field}>
              <label style={styles.label}>
                Status
              </label>

              <select
                name="active"
                value={form.active}
                onChange={handleChange}
                style={styles.input}
              >
                <option value={1}>
                  Active
                </option>

                <option value={0}>
                  Inactive
                </option>
              </select>
            </div>
          </div>

          <div style={styles.formButtons}>
            <button
              type="submit"
              style={styles.primaryButton}
            >
              {editingId
                ? "Update Product"
                : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                style={styles.cancelButton}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Products Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <div>
            <h2 style={styles.sectionTitle}>
              All Products
            </h2>

            <p style={styles.subtitle}>
              {products.length} product(s)
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <div style={styles.empty}>
            No products found.
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>
                    Product
                  </th>

                  <th style={styles.th}>
                    SKU
                  </th>

                  <th style={styles.th}>
                    Category
                  </th>

                  <th style={styles.th}>
                    Price
                  </th>

                  <th style={styles.th}>
                    Stock
                  </th>

                  <th style={styles.th}>
                    Status
                  </th>

                  <th style={styles.th}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td style={styles.td}>
                      <div style={styles.productName}>
                        <span style={styles.icon}>
                          {product.icon || "🔧"}
                        </span>

                        <div>
                          <strong>
                            {product.name}
                          </strong>

                          <div
                            style={styles.muted}
                          >
                            {product.brand || "-"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={styles.td}>
                      {product.sku}
                    </td>

                    <td style={styles.td}>
                      {product.category}
                    </td>

                    <td style={styles.td}>
                      ₹
                      {Number(
                        product.price || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td style={styles.td}>
                      {product.stock}
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.status,
                          ...(product.active
                            ? styles.active
                            : styles.inactive),
                        }}
                      >
                        {product.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actionButtons}>
                        <button
                          onClick={() =>
                            startEdit(product)
                          }
                          style={styles.editButton}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            deleteProduct(product)
                          }
                          style={styles.deleteButton}
                        >
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  step,
}) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        step={step}
        style={styles.input}
      />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "30px",
    fontFamily:
      "Inter, Arial, Helvetica, sans-serif",
    color: "#111827",
  },

  header: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 800,
  },

  subtitle: {
    margin: "6px 0 0",
    color: "#6b7280",
  },

  actions: {
    display: "flex",
    gap: "10px",
  },

  backButton: {
    textDecoration: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: 700,
    marginRight: 110,
  },

  refreshButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#111827",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  },

  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "14px 18px",
    borderRadius: "10px",
    marginBottom: "20px",
    fontWeight: 600,
  },

  formCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },

  tableCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },

  sectionTitle: {
    margin: "0 0 20px",
    fontSize: "21px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  label: {
    fontSize: "14px",
    fontWeight: 700,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    background: "#ffffff",
  },

  formButtons: {
    marginTop: "22px",
    display: "flex",
    gap: "10px",
  },

  primaryButton: {
    border: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  },

  cancelButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#111827",
    padding: "11px 18px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  },

  tableHeader: {
    marginBottom: "20px",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "950px",
  },

  th: {
    textAlign: "left",
    padding: "13px",
    background: "#f9fafb",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "13px",
  },

  td: {
    padding: "14px 13px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "14px",
  },

  productName: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  icon: {
    width: "38px",
    height: "38px",
    borderRadius: "8px",
    background: "#f3f4f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  muted: {
    color: "#6b7280",
    fontSize: "12px",
    marginTop: "3px",
  },

  status: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
  },

  active: {
    background: "#dcfce7",
    color: "#166534",
  },

  inactive: {
    background: "#fee2e2",
    color: "#991b1b",
  },

  actionButtons: {
    display: "flex",
    gap: "7px",
  },

  editButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: 600,
  },

  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: 600,
  },

  empty: {
    padding: "40px",
    textAlign: "center",
    color: "#6b7280",
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Arial, sans-serif",
  },
};