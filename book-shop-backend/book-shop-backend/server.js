const express = require("express");
const cors = require("cors");

require("dotenv").config();

const app = express();

/* ================= GLOBAL MIDDLEWARE ================= */

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ================= REDIRECT MIDDLEWARE ================= */

app.use((req, res, next) => {
  if (req.headers.host.startsWith("www.")) {
    return res.redirect(
      301,
      "https://" +
      req.headers.host.replace("www.", "") +
      req.url
    );
  }
  next();
});

app.use((req, res, next) => {
  if (
    process.env.NODE_ENV === "production" &&
    req.headers["x-forwarded-proto"] !== "https"
  ) {
    return res.redirect(
      "https://" + req.headers.host + req.url
    );
  }
  next();
});

// ================= ROUTES =================
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/books", require("./routes/bookRoutes"));
app.use("/api/wishlist", require("./routes/wishlistRoutes"));
app.use("/api/requestbook", require("./routes/requestBookRoutes"));
app.use("/api/orders", require("./routes/orders")); // 🔥 must match filename
app.use("/api/stationery", require("./routes/stationeryRoutes"));
app.use("/api/checkout", require("./routes/checkout"));
app.use("/api/delivery", require("./routes/adminDelivery"));
app.use("/uploads", express.static("uploads"));

// ================= HEALTH CHECK =================
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ================= START SERVER =================
app.listen(5001, () => {
  console.log("✅ Backend running at http://localhost:5001");
});
