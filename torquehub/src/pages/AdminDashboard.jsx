
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function AdminDashboard({ onLogout }) {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsResponse, ordersResponse] = await Promise.all([
        fetch(`${API_URL}/admin/stats`),
        fetch(`${API_URL}/admin/orders`),
      ]);

      const statsData = await statsResponse.json();
      const ordersData = await ordersResponse.json();

      if (!statsResponse.ok) {
        throw new Error(
          statsData.message || "Failed to load dashboard stats"
        );
      }

      if (!ordersResponse.ok) {
        throw new Error(
          ordersData.message || "Failed to load orders"
        );
      }

      setStats(statsData.stats || statsData);
      setOrders(
        Array.isArray(ordersData)
          ? ordersData
          : ordersData.orders || []
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("torquehub-token");
      localStorage.removeItem("torquehub-user");
      window.location.assign("/");
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update order status"
        );
      }

      await loadDashboard();
    } catch (err) {
      alert(err.message || "Unable to update order.");
    }
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.center}>
        <h2>Admin Dashboard</h2>
        <p style={styles.error}>{error}</p>

        <button
          onClick={loadDashboard}
          style={styles.primaryButton}
        >
          Retry
        </button>

        <button
          onClick={handleLogout}
          style={styles.logoutButton}
        >
          Logout
        </button>
      </div>
    );
  }

  const dashboardStats = stats || {};

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>TorqueHub Admin</h1>
          <p style={styles.subtitle}>
            Manage products, orders and store performance
          </p>
        </div>

        <div style={styles.actions}>
          <a
            href="/?admin=products"
            style={styles.button}
          >
            Manage Products
          </a>

          <button
            type="button"
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Statistics */}
      <div style={styles.statsGrid}>
        <StatCard
          title="Total Revenue"
          value={`₹${Number(
            dashboardStats.totalRevenue ??
              dashboardStats.total_revenue ??
              0
          ).toLocaleString("en-IN")}`}
        />

        <StatCard
          title="Total Orders"
          value={
            dashboardStats.totalOrders ??
            dashboardStats.total_orders ??
            0
          }
        />

        <StatCard
          title="Pending Orders"
          value={
            dashboardStats.pendingOrders ??
            dashboardStats.pending_orders ??
            0
          }
        />

        <StatCard
          title="Delivered Orders"
          value={
            dashboardStats.deliveredOrders ??
            dashboardStats.delivered_orders ??
            0
          }
        />

        <StatCard
          title="Total Products"
          value={
            dashboardStats.totalProducts ??
            dashboardStats.total_products ??
            0
          }
        />

        <StatCard
          title="Available Stock"
          value={
            dashboardStats.totalStock ??
            dashboardStats.total_stock ??
            0
          }
        />
      </div>

      {/* Orders */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Recent Orders</h2>
            <p style={styles.sectionSubtitle}>
              View and update customer orders
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            style={styles.refreshButton}
          >
            Refresh
          </button>
        </div>

        {orders.length === 0 ? (
          <div style={styles.empty}>
            No orders found.
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Order</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Total</th>
                  <th style={styles.th}>Payment</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order, index) => (
                  <tr key={order.id ?? order.order_id ?? index}>
                    <td style={styles.td}>
                      <strong>
                        {order.order_number ||
                          order.orderNumber ||
                          `#${order.id ?? order.order_id}`}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      <div>
                        {order.customer_name ||
                          order.customerName ||
                          order.name ||
                          "Customer"}
                      </div>

                      <small style={styles.muted}>
                        {order.email || ""}
                      </small>
                    </td>

                    <td style={styles.td}>
                      ₹
                      {Number(
                        order.total_amount ??
                          order.total ??
                          order.amount ??
                          0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td style={styles.td}>
                      {order.payment_method ||
                        order.paymentMethod ||
                        "-"}
                    </td>

                    <td style={styles.td}>
                      <select
                        value={order.status || "placed"}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id ?? order.order_id,
                            e.target.value
                          )
                        }
                        style={styles.select}
                      >
                        <option value="placed">Placed</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td style={styles.td}>
                      {order.created_at
                        ? new Date(
                            order.created_at
                          ).toLocaleDateString("en-IN")
                        : "-"}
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

function StatCard({ title, value }) {
  return (
    <div style={styles.card}>
      <p style={styles.cardTitle}>{title}</p>
      <h2 style={styles.cardValue}>{value}</h2>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "30px",
    boxSizing: "border-box",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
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
    gap: "12px",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
  },

  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    textDecoration: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "12px 18px",
    borderRadius: "8px",
    fontWeight: 700,
    minHeight: "42px",
    boxSizing: "border-box",
    whiteSpace: "nowrap",
  },

  logoutButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#dc2626",
    color: "#ffffff",
    border: "none",
    padding: "12px 20px",
    borderRadius: "8px",
    fontWeight: 700,
    fontSize: "14px",
    minHeight: "42px",
    whiteSpace: "nowrap",
    cursor: "pointer",
    boxSizing: "border-box",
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

  primaryButton: {
    border: "none",
    background: "#111827",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },

  card: {
    background: "#ffffff",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)",
  },

  cardTitle: {
    margin: 0,
    color: "#6b7280",
    fontSize: "14px",
    fontWeight: 600,
  },

  cardValue: {
    margin: "10px 0 0",
    fontSize: "26px",
    fontWeight: 800,
    overflowWrap: "anywhere",
  },

  section: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "22px",
  },

  sectionSubtitle: {
    margin: "5px 0 0",
    color: "#6b7280",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "800px",
  },

  th: {
    textAlign: "left",
    padding: "13px",
    background: "#f9fafb",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },

  td: {
    padding: "14px 13px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "14px",
  },

  muted: {
    color: "#6b7280",
  },

  select: {
    padding: "8px 10px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    background: "#ffffff",
    cursor: "pointer",
    maxWidth: "150px",
  },

  empty: {
    padding: "40px",
    textAlign: "center",
    color: "#6b7280",
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px",
    fontFamily: "Arial, sans-serif",
    padding: "24px",
    boxSizing: "border-box",
  },

  error: {
    color: "#dc2626",
    background: "#fee2e2",
    padding: "12px 18px",
    borderRadius: "8px",
    textAlign: "center",
  },
};

