
import { useEffect, useState } from "react";
import "./style.css";

const API = "http://localhost:5000/api";

function getError(data, fallback) {
  return data?.message || data?.error || fallback;
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getError(data, `Request failed (${response.status})`));
  }

  return data;
}

    const emptyProduct = {
    sku: "",
    name: "",
    brand: "",
    category: "Brakes",
    price: "",
    old_price: "",
    rating: "0",
    reviews: "0",
    stock: "0",
    icon: "disc",
    tag: "",
    active: 1
    };


export default function App() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("torquehub_admin_token") || ""
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [admin, setAdmin] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ ...emptyProduct });
  const [productFormOpen, setProductFormOpen] = useState(false);

  async function login(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await readResponse(response);

      if (!data.token) {
        throw new Error("Login response did not contain a token.");
      }

      sessionStorage.setItem("torquehub_admin_token", data.token);
      setToken(data.token);
      setAdmin(data.admin || null);
      setPassword("");
      setNotice("Login successful.");
    } catch (err) {
      setError(err.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("torquehub_admin_token");
    setToken("");
    setAdmin(null);
    setStats(null);
    setOrders([]);
    setProducts([]);
    setError("");
    setNotice("");
  }

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    if (response.status === 401 || response.status === 403) {
      logout();
      throw new Error("Session expired or admin access denied. Please log in again.");
    }

    return readResponse(response);
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const [statsData, ordersData, productsData] = await Promise.all([
        apiRequest("/admin/stats"),
        apiRequest("/admin/orders"),
        apiRequest("/admin/products")
      ]);

      setStats(statsData.stats || statsData);
      setOrders(Array.isArray(ordersData) ? ordersData : ordersData.orders || []);
      setProducts(
        Array.isArray(productsData) ? productsData : productsData.products || []
      );
    } catch (err) {
      setError(err.message || "Unable to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  async function updateOrderStatus(orderId, status) {
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      setNotice(`Order #${orderId} status updated.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message || "Could not update order status.");
    }
  }

  

function openAddProduct() {
  setEditingProduct(null);
  setProductForm({ ...emptyProduct });
  setProductFormOpen(true);
  setError("");
  setNotice("");
}

function openEditProduct(product) {
  setEditingProduct(product.id);
  setProductFormOpen(true);
  setProductForm({
    ...emptyProduct,
    ...product,
    price: String(product.price ?? ""),
    old_price: String(product.old_price ?? ""),
    rating: String(product.rating ?? "0"),
    reviews: String(product.reviews ?? "0"),
    stock: String(product.stock ?? "0"),
    active: product.active === 0 ? 0 : 1
  });
  setError("");
  setNotice("");
}

async function saveProduct(event) {
  event.preventDefault();
  setError("");
  setNotice("");

  const payload = {
    ...productForm,
    sku: productForm.sku.trim(),
    name: productForm.name.trim(),
    brand: productForm.brand.trim(),
    category: productForm.category.trim().toLowerCase(),
    price: Number(productForm.price),
    old_price: Number(productForm.old_price || 0),
    rating: Number(productForm.rating || 0),
    reviews: Number(productForm.reviews || 0),
    stock: Number(productForm.stock || 0),
    active: Number(productForm.active)
  };

  if (
    !payload.sku ||
    !payload.name ||
    !payload.brand ||
    !payload.category ||
    !Number.isFinite(payload.price) ||
    payload.price < 0 ||
    payload.old_price < 0 ||
    payload.stock < 0
  ) {
    setError("Please enter valid product details and non-negative prices/stock.");
    return;
  }

  setLoading(true);

  try {
    const isEditing = editingProduct !== null;
    const path = isEditing
      ? `/admin/products/${editingProduct}`
      : "/admin/products";

    await apiRequest(path, {
      method: isEditing ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });

    setEditingProduct(null);
        setProductFormOpen(false);
        setProductForm({ ...emptyProduct });
        setNotice(
        isEditing
            ? "Product updated successfully."
            : "Product added successfully."
        );
    await loadDashboard();
    setPage("products");
  } catch (err) {
    setError(err.message || "Unable to save product.");
  } finally {
    setLoading(false);
  }
}

async function deleteProduct(product) {
  const confirmed = window.confirm(
    `Delete "${product.name}"? This action may not be reversible.`
  );

  if (!confirmed) return;

  setError("");
  setNotice("");
  setLoading(true);

  try {
    await apiRequest(`/admin/products/${product.id}`, {
      method: "DELETE"
    });

    setNotice("Product deleted successfully.");
    await loadDashboard();
  } catch (err) {
    setError(err.message || "Unable to delete product.");
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
    // Load once when a login token becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!token) {
    return (
      <main className="login-page">
        <form className="login-card" onSubmit={login}>
          <div className="brand-mark">TH</div>
          <p className="eyebrow">TORQUEHUB CONTROL CENTER</p>
          <h1>Admin Login</h1>
          <p className="muted">Sign in with your authorized admin account.</p>

          {error && <div className="alert error">{error}</div>}

          <label htmlFor="email">Admin email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button className="primary-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign in securely"}
          </button>

          <p className="login-footnote">
            Authorized administrators only.
          </p>
        </form>
      </main>
    );
  }

  const totalOrders = stats?.totalOrders ?? stats?.total_orders ?? orders.length;
  const revenue =
    stats?.totalRevenue ?? stats?.total_revenue ?? stats?.revenue ?? 0;
  const pendingOrders =
    stats?.pendingOrders ?? stats?.pending_orders ??
    orders.filter((order) => order.status === "placed").length;
  const totalProducts =
    stats?.totalProducts ?? stats?.total_products ?? products.length;

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">TH</div>
          <div>
            <strong>TorqueHub</strong>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <button
          className={`nav-item ${page === "dashboard" ? "active" : ""}`}
          onClick={() => setPage("dashboard")}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className={`nav-item ${page === "orders" ? "active" : ""}`}
          onClick={() => setPage("orders")}
        >
          <span>▤</span> Orders
          <span className="nav-count">{orders.length}</span>
        </button>

        <button
          className={`nav-item ${page === "products" ? "active" : ""}`}
          onClick={() => setPage("products")}
        >
          <span>◇</span> Products
          <span className="nav-count">{products.length}</span>
        </button>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="avatar">A</div>
            <div className="profile-text">
              <strong>{admin?.name || "Administrator"}</strong>
              <span>{admin?.email || email}</span>
            </div>
          </div>
          <button className="logout-button" onClick={logout}>
            ↪ Log out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">TORQUEHUB / MANAGEMENT</p>
            <h1>
              {page === "dashboard"
                ? "Dashboard"
                : page === "orders"
                ? "Orders"
                : "Products"}
            </h1>
          </div>
          <button
            className="refresh-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            ↻ {loading ? "Loading..." : "Refresh data"}
          </button>
        </header>

        {error && <div className="alert error">{error}</div>}
        {notice && <div className="alert success">{notice}</div>}

        {page === "dashboard" && (
          <>
            <section className="welcome-panel">
              <div>
                <p className="eyebrow">STORE OVERVIEW</p>
                <h2>Welcome to TorqueHub</h2>
                <p>Monitor orders, products and store performance.</p>
              </div>
              <div className="welcome-icon">⚙</div>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span className="stat-icon">▤</span>
                <p>Total orders</p>
                <h2>{totalOrders}</h2>
                <span className="stat-note">All recorded orders</span>
              </article>

              <article className="stat-card">
                <span className="stat-icon">₹</span>
                <p>Total revenue</p>
                <h2>{`₹${Number(revenue || 0).toLocaleString("en-IN")}`}</h2>
                <span className="stat-note">Based on backend statistics</span>
              </article>

              <article className="stat-card">
                <span className="stat-icon">◷</span>
                <p>Placed orders</p>
                <h2>{pendingOrders}</h2>
                <span className="stat-note">Orders awaiting processing</span>
              </article>

              <article className="stat-card">
                <span className="stat-icon">◇</span>
                <p>Total products</p>
                <h2>{totalProducts}</h2>
                <span className="stat-note">Catalog items</span>
              </article>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h2>Recent orders</h2>
                  <p>Latest orders from your existing MySQL database.</p>
                </div>
                <button className="text-button" onClick={() => setPage("orders")}>
                  View all →
                </button>
              </div>
              <OrdersTable
                orders={orders.slice(0, 5)}
                onStatusChange={updateOrderStatus}
              />
            </section>
          </>
        )}

        {page === "orders" && (
          <section className="content-card">
            <div className="section-heading">
              <div>
                <h2>Order management</h2>
                <p>Update the fulfillment status of customer orders.</p>
              </div>
              <span className="pill">{orders.length} orders</span>
            </div>
            <OrdersTable orders={orders} onStatusChange={updateOrderStatus} />
          </section>
        )}

        
{page === "products" && (
  <section className="content-card">
    <div className="section-heading">
      <div>
        <h2>Product catalog</h2>
        <p>Add, edit or remove products from the store catalog.</p>
      </div>

      <button
        className="primary-button product-add-button"
        type="button"
        onClick={openAddProduct}
      >
        + Add product
      </button>
    </div>

    {/* {(editingProduct !== null || productForm !== emptyProduct) && null} */}

        {productFormOpen && (
          <p className="muted">Editing product ID: {editingProduct}</p>
    )}

    {products.length === 0 ? (
      <p className="empty-state">No products found in the database.</p>
    ) : (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>#{product.id}</td>
                <td>
                  <strong>{product.name}</strong>
                  <small>{product.sku || product.brand || "—"}</small>
                </td>
                <td>{product.category || "—"}</td>
                <td>
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </td>
                <td>{product.stock ?? 0}</td>
                <td>
                  <span className={`status ${
                    product.active === 0 || product.active === false
                      ? "status-cancelled"
                      : "status-delivered"
                  }`}>
                    {product.active === 0 || product.active === false
                      ? "Inactive"
                      : "Active"}
                  </span>
                </td>
                <td>
                  <div className="product-actions">
                    <button
                      type="button"
                      className="small-action"
                      onClick={() => openEditProduct(product)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="small-action danger-action"
                      onClick={() => deleteProduct(product)}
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

    {productFormOpen && (
      <form className="product-form" onSubmit={saveProduct}>
        <div className="section-heading">
          <div>
            <h2>{editingProduct !== null ? "Edit product" : "Add product"}</h2>
            <p>Fields marked * are required.</p>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => {
            setEditingProduct(null);
            setProductFormOpen(false);
            setNotice("");
            setProductForm({ ...emptyProduct });
            }}
                    >
            Cancel
          </button>
        </div>

        <div className="product-form-grid">
          {[
            ["sku", "SKU *"],
            ["name", "Product name *"],
            ["brand", "Brand *"],
            ["price", "Selling price *"],
            ["old_price", "Old price"],
            ["rating", "Rating"],
            ["reviews", "Review count"],
            ["stock", "Stock quantity"],
            ["icon", "Product icon"],
            ["tag", "Product tag"]
          ].map(([key, label]) => (
            <label className="form-field" key={key}>
              {label}
              <input
                required={["sku", "name", "brand", "price"].includes(key)}
                type={["price", "old_price", "rating", "reviews", "stock"].includes(key)
                  ? "number"
                  : "text"}
                min={["price", "old_price", "rating", "reviews", "stock"].includes(key)
                  ? "0"
                  : undefined}
                step={key === "rating" ? "0.1" : "any"}
                value={productForm[key] ?? ""}
                onChange={(event) =>
                  setProductForm((previous) => ({
                    ...previous,
                    [key]: event.target.value
                  }))
                }
              />
            </label>
          ))}

          <label className="form-field">
            Category *
            <select
              required
              value={productForm.category}
              onChange={(event) =>
                setProductForm((previous) => ({
                  ...previous,
                  category: event.target.value
                }))
              }
            >
              <option value="Brakes">Brakes</option>
              <option value="Body">Body</option>
              <option value="Electrical">Electrical</option>
              <option value="Engine">Engine</option>
              <option value="Filters">Filters</option>
              <option value="Lighting">Lighting</option>
              <option value="Suspension">Suspension</option>
            </select>
          </label>

          <label className="form-field">
            Product status
            <select
              value={String(productForm.active)}
              onChange={(event) =>
                setProductForm((previous) => ({
                  ...previous,
                  active: Number(event.target.value)
                }))
              }
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </label>
        </div>

        <button
          className="primary-button form-submit"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : editingProduct !== null
            ? "Save changes"
            : "Add product"}
        </button>
      </form>
    )}
  </section>
)}

        <footer className="footer">
          TorqueHub Admin · Connected to the existing backend
        </footer>
      </main>
    </div>
  );
}

function OrdersTable({ orders, onStatusChange }) {
  if (!orders.length) {
    return <p className="empty-state">No orders found.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <strong>{order.order_number || `#${order.id}`}</strong>
                <small>ID: {order.id}</small>
              </td>
              <td>
                <strong>{order.customer_name || "Customer"}</strong>
                <small>{order.email || order.customer_email || "—"}</small>
              </td>
              <td>
                {order.created_at
                  ? new Date(order.created_at).toLocaleDateString("en-IN")
                  : "—"}
              </td>
              <td>₹{Number(order.total || 0).toLocaleString("en-IN")}</td>
              <td>
                <span
                  className={`status status-${String(order.status || "placed")
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {order.status || "placed"}
                </span>
              </td>
              <td>
                <select
                  className="status-select"
                  value={order.status || "placed"}
                  onChange={(event) =>
                    onStatusChange(order.id, event.target.value)
                  }
                  aria-label={`Update order ${order.id} status`}
                >
                  <option value="placed">Placed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}