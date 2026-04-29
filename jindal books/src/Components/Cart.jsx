import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../Styles/Cart.module.css";

const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const userId = Number(localStorage.getItem("userId"));
  const navigate = useNavigate();
  

  // 🔹 Fetch cart items
  const loadCart = async () => {
    if (!userId) return;

    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/cart/${userId}`
      );
      const data = await res.json();
      setCartItems(data || []);
    } catch (err) {
      console.error("Cart fetch error:", err);
    }
  };

  useEffect(() => {
    loadCart();
  }, [userId]);

  // 🔹 Remove item
  const removeItem = async (cartId) => {
    await fetch(
      `https://api.mahayashada.org/api/cart/${cartId}`,
      { method: "DELETE" }
    );

    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // 🔹 Update quantity
  const updateQuantity = async (cartId, quantity) => {
    if (quantity < 1) return;

    await fetch(
      "https://api.mahayashada.org/api/cart/update",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId, quantity }),
      }
    );

    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // ✅ TOTAL
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + Number(item.total_price || 0),
    0
  );

  // 🔹 EMPTY CART UI
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className={styles.emptyPage}>
        <h2>Your Cart</h2>
        <p>No items added in cart 🛒</p>

        <Link to="/" className={styles.shopBtn}>
          Add Items
        </Link>
      </div>
    );
  }

  // 🔹 CART PAGE UI
  return (
    <div className={styles.cartWrapper}>
      {/* LEFT */}
      <div className={styles.cartLeft}>
        <h2>My Cart ({cartItems.length})</h2>

        {cartItems.map((item) => (
          <div key={item.cart_id} className={styles.cartItem}>
            <img
  src={
    item.image
      ? `https://api.mahayashada.org/uploads/${
          item.product_type === "item" ? "items" : "books"
        }/${item.image}`
      : "/default.png"
  }
  alt=""
  onError={(e) => {
    e.target.src = "/default.png";
  }}
/>

            <div className={styles.itemDetails}>
              <h4>{item.name}</h4>

              {Number(item.discount_percent) > 0 && (
                <p className={styles.mrpRow}>
                  <span className={styles.mrp}>₹ {item.mrp}</span>
                  <span className={styles.discount}>
                    {item.discount_percent}% OFF
                  </span>
                </p>
              )}

              <p className={styles.price}>₹ {formatPrice (item.final_price)}</p>

              <small>(Packing charges included)</small>

              <div className={styles.controls}>
                <div className={styles.qtyBox}>
                  <button
                    onClick={() => {
                      if (item.quantity === 1) {
                        removeItem(item.cart_id);
                      } else {
                        updateQuantity(
                          item.cart_id,
                          item.quantity - 1
                        );
                      }
                    }}
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      updateQuantity(
                        item.cart_id,
                        item.quantity + 1
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() =>
                    removeItem(item.cart_id)
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RIGHT */}
      <div className={styles.cartRight}>
        <h3>Cart Details</h3>

        <div className={styles.summaryRow}>
          <span>
            Cart Total (
{cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
)
          </span>
          <span>₹ {formatPrice(totalAmount)}</span>
        </div>

        <div className={styles.summaryRow}>
          <strong>Sub Total</strong>
          <strong>₹ {formatPrice(totalAmount)}</strong>
        </div>

        <div className={styles.couponBox}>
          <input
            type="text"
            placeholder="Enter Coupon Code"
          />
          <button>APPLY</button>
        </div>

        {/* ✅ UPDATED BUTTON */}
        <button
          className={styles.placeOrder}
          onClick={() => {
            if (!userId) {
              alert("Please login first");
              navigate("/user-login");
              return;
            }

            navigate("/checkout"); // 🔥 Go to address page
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;