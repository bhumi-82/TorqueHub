import React, { useCallback, useEffect, useState } from 'react';

const API = 'http://localhost:5000/api';

export default function AdminDashboard({ onLogout }) {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [statsResponse, ordersResponse] = await Promise.all([
        fetch(`${API}/admin/stats`),
        fetch(`${API}/admin/orders`),
      ]);

      const statsData = await statsResponse.json();
      const ordersData = await ordersResponse.json();

      if (!statsResponse.ok) {
        throw new Error(statsData.message || 'Failed to load stats');
      }

      if (!ordersResponse.ok) {
        throw new Error(ordersData.message || 'Failed to load orders');
      }

      setStats(statsData.stats || statsData);
      setOrders(
        Array.isArray(ordersData)
          ? ordersData
          : ordersData.orders || []
      );
    } catch (err) {
      setError(err.message || 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = () => {
    if (typeof onLogout === 'function') {
      onLogout();
    } else {
      localStorage.removeItem('torquehub-token');
      localStorage.removeItem('torquehub-user');
      window.location.assign('/');
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const getValue = (...values) =>
    values.find((value) => value !== undefined && value !== null) ?? 0;

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f3f4f6',
      color: '#111827',
      padding: '28px',
      boxSizing: 'border-box',
      fontFamily: 'Arial, sans-serif',
    },

    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '20px',
      flexWrap: 'wrap',
      marginBottom: '28px',
      background: '#ffffff',
      padding: '28px 30px',
      borderRadius: '16px',
      boxShadow: '0 4px 18px rgba(0,0,0,0.06)',
    },

    actions: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: '12px',
      flexWrap: 'wrap',
    },

    button: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#111827',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      padding: '12px 20px',
      cursor: 'pointer',
      fontWeight: 700,
      fontSize: '15px',
      minHeight: '44px',
      boxSizing: 'border-box',
      whiteSpace: 'nowrap',
      textDecoration: 'none',
    },

    refreshButton: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#ffffff',
      color: '#111827',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      padding: '12px 20px',
      cursor: 'pointer',
      fontWeight: 700,
      fontSize: '15px',
      minHeight: '44px',
      boxSizing: 'border-box',
      whiteSpace: 'nowrap',
    },

    logoutButton: {
      position: 'static',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#dc2626',
      color: '#ffffff',
      border: 'none',
      boxShadow: 'none',
      outline: 'none',
      borderRadius: '8px',
      padding: '12px 20px',
      cursor: 'pointer',
      fontWeight: 700,
      fontSize: '15px',
      minHeight: '44px',
      boxSizing: 'border-box',
      whiteSpace: 'nowrap',
    },

    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '18px',
      marginBottom: '28px',
    },

    card: {
      background: '#ffffff',
      padding: '22px',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
    },

    cardLabel: {
      color: '#6b7280',
      margin: '0 0 10px',
      fontSize: '14px',
    },

    cardValue: {
      margin: 0,
      fontSize: '26px',
      overflowWrap: 'anywhere',
    },

    section: {
      background: '#ffffff',
      padding: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 18px rgba(0,0,0,0.05)',
    },

    tableWrapper: {
      width: '100%',
      overflowX: 'auto',
    },

    table: {
      width: '100%',
      minWidth: '600px',
      borderCollapse: 'collapse',
      textAlign: 'left',
    },

    th: {
      padding: '14px',
      background: '#f9fafb',
      borderBottom: '1px solid #e5e7eb',
      whiteSpace: 'nowrap',
    },

    td: {
      padding: '14px',
      borderBottom: '1px solid #e5e7eb',
    },

    error: {
      background: '#fee2e2',
      color: '#991b1b',
      padding: '18px',
      borderRadius: '10px',
      marginBottom: '20px',
    },
  };

  const dashboardStats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(
        getValue(stats.totalRevenue, stats.total_revenue)
      ),
    },
    {
      title: 'Total Orders',
      value: getValue(stats.totalOrders, stats.total_orders),
    },
    {
      title: 'Pending Orders',
      value: getValue(stats.pendingOrders, stats.pending_orders),
    },
    {
      title: 'Delivered Orders',
      value: getValue(stats.deliveredOrders, stats.delivered_orders),
    },
    {
      title: 'Total Products',
      value: getValue(stats.totalProducts, stats.total_products),
    },
    {
      title: 'Available Stock',
      value: getValue(stats.totalStock, stats.total_stock),
    },
  ];

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={{ margin: 0, fontSize: '30px' }}>
            TorqueHub Admin
          </h1>
          <p style={{ color: '#6b7280', marginBottom: 0 }}>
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
            onClick={loadDashboard}
            style={styles.refreshButton}
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            Logout
          </button>
        </div>
      </header>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <div style={styles.error}>
          <p>{error}</p>
          <button
            type="button"
            onClick={loadDashboard}
            style={styles.button}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div style={styles.statsGrid}>
            {dashboardStats.map((item) => (
              <div key={item.title} style={styles.card}>
                <p style={styles.cardLabel}>{item.title}</p>
                <h2 style={styles.cardValue}>{item.value}</h2>
              </div>
            ))}
          </div>

          <section style={styles.section}>
            <h2 style={{ marginTop: 0 }}>Recent Orders</h2>
            <p style={{ color: '#6b7280' }}>
              View your customer orders.
            </p>

            {orders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {['Order ID', 'Customer', 'Total', 'Status'].map(
                        (heading) => (
                          <th key={heading} style={styles.th}>
                            {heading}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order, index) => (
                      <tr key={order.id ?? order.order_id ?? index}>
                        <td style={styles.td}>
                          {order.order_number ||
                            order.orderNumber ||
                            order.id ||
                            order.order_id ||
                            '—'}
                        </td>

                        <td style={styles.td}>
                          {order.customer_name ||
                            order.customerName ||
                            order.name ||
                            order.email ||
                            'Customer'}
                        </td>

                        <td style={styles.td}>
                          {formatCurrency(
                            order.total_amount ??
                              order.total ??
                              order.amount
                          )}
                        </td>

                        <td style={styles.td}>
                          {order.status || 'Pending'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

