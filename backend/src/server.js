
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool, testConnection } from "./db.js";

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// Health check
app.get("/api/health", async (req, res) => {
  try {
    res.json({
      success: true,
      message: "TorqueHub API is running",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')",
      [name, email, hashedPassword]
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Registration failed" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const [users] = await pool.query(
      "SELECT id, name, email, password, role FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = users[0];
    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is missing in backend .env",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed" });
  }
});


/* ========== SECURE ADMIN LOGIN ========== */
app.post("/api/admin/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is missing in .env",
      });
    }

    const [rows] = await pool.query(
      `SELECT id, name, email, password, role
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (rows.length === 0 || rows[0].role !== "admin") {
      return res.status(401).json({
        message: "Invalid admin credentials",
      });
    }

    const admin = rows[0];
    const passwordMatches = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid admin credentials",
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({
      message: "Admin login failed",
    });
  }
});

/* ========== ADMIN AUTHORIZATION ========== */
function requireAdmin(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Admin login required",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Admin access denied",
      });
    }

    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired login. Please log in again.",
    });
  }
}

/* Protect every admin route declared below this line */
app.use("/api/admin", requireAdmin);


// Get categories
app.get("/api/categories", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM categories"
    );

    res.json(rows);
  } catch (error) {
    console.error("Categories error:", error);
    res.status(500).json({
      message: "Failed to load categories",
    });
  }
});

// Get active products
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products WHERE active = 1 ORDER BY id DESC"
    );

    res.json(rows);
  } catch (error) {
    console.error("Products error:", error);
    res.status(500).json({
      message: "Failed to load products",
    });
  }
});

// Admin: get all products
app.get("/api/admin/products", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products ORDER BY id DESC"
    );

    res.json(rows);
  } catch (error) {
    console.error("Admin products error:", error);
    res.status(500).json({
      message: "Failed to load admin products",
    });
  }
});

// Admin: add product
app.post("/api/admin/products", async (req, res) => {
  try {
    const {
      sku,
      name,
      brand,
      category,
      price,
      old_price,
      rating,
      reviews,
      stock,
      icon,
      tag,
      active,
    } = req.body;

    if (!sku || !name || !category || price == null) {
      return res.status(400).json({
        message: "SKU, name, category and price are required",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO products
      (sku, name, brand, category, price, old_price, rating,
       reviews, stock, icon, tag, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sku,
        name,
        brand || "",
        category,
        Number(price),
        Number(old_price || 0),
        Number(rating || 0),
        Number(reviews || 0),
        Number(stock || 0),
        icon || "",
        tag || "",
        active === false || Number(active) === 0 ? 0 : 1,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Add product error:", error);
    res.status(500).json({
      message: "Failed to add product",
      error:
        error.code === "ER_DUP_ENTRY"
          ? "SKU already exists"
          : error.message,
    });
  }
});

// Admin: update product
app.put("/api/admin/products/:id", async (req, res) => {
  try {
    const {
      sku,
      name,
      brand,
      category,
      price,
      old_price,
      rating,
      reviews,
      stock,
      icon,
      tag,
      active,
    } = req.body;

    const [result] = await pool.query(
      `UPDATE products SET
        sku = ?, name = ?, brand = ?, category = ?,
        price = ?, old_price = ?, rating = ?, reviews = ?,
        stock = ?, icon = ?, tag = ?, active = ?
       WHERE id = ?`,
      [
        sku,
        name,
        brand || "",
        category,
        Number(price),
        Number(old_price || 0),
        Number(rating || 0),
        Number(reviews || 0),
        Number(stock || 0),
        icon || "",
        tag || "",
        active === false || Number(active) === 0 ? 0 : 1,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({
      message: "Failed to update product",
    });
  }
});

// Admin: delete product
app.delete("/api/admin/products/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM products WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      message: "Failed to delete product",
    });
  }
});

// Checkout: create order and order items in a transaction
app.post("/api/orders", async (req, res) => {
  let connection;

  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      state,
      postal_code,
      shipping_method,
      payment_method,
      coupon,
      items,
      subtotal,
      discount,
      shipping,
      tax,
      total,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    if (!customer_name?.trim() || !customer_email?.trim()) {
      return res.status(400).json({
        message: "Customer name and email are required",
      });
    }

    if (
      !customer_phone ||
      !shipping_address?.trim() ||
      !city?.trim() ||
      !/^\d{6}$/.test(String(postal_code || ""))
    ) {
      return res.status(400).json({
        message: "Valid phone, address, city and 6-digit pincode are required",
      });
    }

    // Validate amounts before starting the transaction
    const orderSubtotal = Number(subtotal);
    const orderDiscount = Number(discount || 0);
    const orderShipping = Number(shipping || 0);
    const orderTax = Number(tax);
    const orderTotal = Number(total);

    if (
      !Number.isFinite(orderSubtotal) ||
      !Number.isFinite(orderDiscount) ||
      !Number.isFinite(orderShipping) ||
      !Number.isFinite(orderTax) ||
      !Number.isFinite(orderTotal) ||
      orderSubtotal < 0 ||
      orderDiscount < 0 ||
      orderShipping < 0 ||
      orderTax < 0 ||
      orderTotal < 0
    ) {
      return res.status(400).json({
        message: "Invalid order amount",
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const orderNumber = `TH${Date.now()}`;

    // 1. Create the main order first
    const [orderResult] = await connection.query(
      `INSERT INTO orders
      (
        order_number,
        customer_name,
        email,
        phone,
        address,
        city,
        state,
        pincode,
        shipping_method,
        payment_method,
        coupon,
        subtotal,
        discount,
        shipping_cost,
        tax,
        total,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'placed')`,
      [
        orderNumber,
        customer_name.trim(),
        customer_email.trim(),
        String(customer_phone),
        shipping_address.trim(),
        city.trim(),
        state || "Gujarat",
        String(postal_code),
        shipping_method || "standard",
        payment_method || "upi",
        coupon || null,
        orderSubtotal,
        orderDiscount,
        orderShipping,
        orderTax,
        orderTotal,
      ]
    );

    // 2. Insert each item and update stock
    for (const item of items) {
      const productId = Number(item.product_id ?? item.id);
      const quantity = Number(item.quantity ?? item.qty);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error("Invalid product or quantity in cart");
      }

      const [products] = await connection.query(
        `SELECT id, name, price, stock
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [productId]
      );

      if (products.length === 0) {
        throw new Error(`Product ${productId} not found`);
      }

      const product = products[0];

      if (Number(product.stock) < quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      // Database column is unit_price, not price
      await connection.query(
        `INSERT INTO order_items
        (order_id, product_id, product_name, unit_price, quantity)
        VALUES (?, ?, ?, ?, ?)`,
        [
          orderResult.insertId,
          product.id,
          product.name,
          Number(product.price),
          quantity,
        ]
      );

      await connection.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [quantity, product.id]
      );
    }

    // 3. Commit only after all items succeed
    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId: orderResult.insertId,
      orderNumber,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Checkout rollback error:", rollbackError);
      }
    }

    console.error("Checkout error:", error);

    res.status(500).json({
      message: error.message || "Failed to place order",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Admin: dashboard statistics
app.get("/api/admin/stats", async (req, res) => {
  try {
    const [[orderStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalOrders,
        COALESCE(SUM(total), 0) AS totalRevenue,
        SUM(CASE WHEN status = 'placed' THEN 1 ELSE 0 END)
          AS pendingOrders
      FROM orders
    `);

    const [[productStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalProducts,
        COALESCE(SUM(stock), 0) AS totalStock
      FROM products
    `);

    res.json({
      ...orderStats,
      ...productStats,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({
      message: "Failed to load dashboard stats",
    });
  }
});

// Admin: all orders
app.get("/api/admin/orders", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM orders ORDER BY id DESC"
    );

    res.json(rows);
  } catch (error) {
    console.error("Admin orders error:", error);
    res.status(500).json({
      message: "Failed to load orders",
    });
  }
});

// Admin: update order status
app.patch("/api/admin/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    // These values match the database ENUM
    const allowedStatuses = [
      "placed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const [result] = await pool.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order status updated",
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({
      message: "Failed to update order status",
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Start server
async function startServer() {
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log(`TorqueHub API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not start TorqueHub API:", error);
    process.exit(1);
  }
}

startServer();