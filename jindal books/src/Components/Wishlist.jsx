import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../Styles/Wishlist.module.css";


const Wishlist = () => {
  const [items, setItems] = useState([]);
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [toast, setToast] = useState(false);

  const loadWishlist = async () => {
    if (!userId) return;

    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/wishlist/${userId}`
      );
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Wishlist load error:", error);
      setItems([]);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, [userId]);

  const removeFromWishlist = async (productId, productType) => {
    await fetch("https://api.mahayashada.org/api/wishlist/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, bookId: productId, productType }),
    });

    loadWishlist();
  };

const moveToCart = async (productId, productType) => {

  const res = await fetch("https://api.mahayashada.org/api/cart/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId,
      bookId: productId,
      productType
    }),
  });

  if (res.ok) {

    setToast(true);

    setTimeout(() => {
      setToast(false);
    }, 3500);

  }

  await removeFromWishlist(productId, productType);

  window.dispatchEvent(new Event("cartUpdated"));

};

  if (!items || items.length === 0) {
    return (
      <div className={styles.emptyPage}>
        <h2>Your Wishlist</h2>
        <p>No items added to wishlist ❤️</p>
        <Link to="/" className={styles.shopBtn}>
          Add Items
        </Link>
      </div>
    );
  }


  const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  return (
    
    <div className={styles.page}>
      {toast && (
  <>
    <div className={styles.toastOverlay}></div>

    <div className={`${styles.toast} ${styles.show}`}>
      ✅ Item added to cart successfully
    </div>
  </>
)}
      <h2 className={styles.title}>
        My Wishlist <span>({items.length} items)</span>
      </h2>

      <div className={styles.grid}>
        {items.map((item) => (
          <div key={item.wishlist_id} className={styles.card}>
            
            <button
              className={styles.removeBtn}
              onClick={(e) => {
                e.stopPropagation();
                removeFromWishlist(item.product_id, item.product_type);
              }}
            >
              ✕
            </button>

            <Link
              to={
                item.product_type === "book"
                  ? `/book/${item.product_id}`
                  : `/stationery/${item.product_id}`
              }
              className={styles.imageBox}
            >
              <img
              src={
  item.image
    ? `https://api.mahayashada.org/uploads/${
        item.product_type === "item" ? "items" : "books"
      }/${item.image}`
    : "/default.png"
}
              />
            </Link>

            <div className={styles.details}>
              <h4>{item.name}</h4>

              <div className={styles.priceRow}>
                {item.discount_percent > 0 && (
                  <span className={styles.mrp}>₹ {item.mrp}</span>
                )}

                <span className={styles.price}>
                  ₹ {formatPrice(item.final_price)}
                </span>

                {item.discount_percent > 0 && (
                  <span className={styles.off}>
                    {item.discount_percent}% OFF
                  </span>
                )}
              </div>
            </div>

            <button
              className={styles.moveBtn}
              onClick={(e) => {
                e.stopPropagation();
                moveToCart(item.product_id, item.product_type);
              }}
            >
              MOVE TO CART
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
