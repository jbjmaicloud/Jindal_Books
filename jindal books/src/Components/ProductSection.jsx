import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import styles from "../Styles/productSection.module.css";


export default function ProductSection({ title, products, viewMoreLink, limit }) {
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [toast, setToast] = useState("");
  const [cartMap, setCartMap] = useState({});
  const [wishlistMap, setWishlistMap] = useState({});
const adminId = sessionStorage.getItem("adminId");
const isAdmin = !!adminId;


  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  /* ================= LOAD CART ================= */
  const loadCart = async () => {
    if (!userId) return;

    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/cart/${userId}`
      );
      const data = await res.json();

      const map = {};
      data.forEach(item => {
        map[`${item.product_type}_${item.product_id}`] = {
          cartId: item.cart_id,
          qty: item.quantity
        };
      });

      setCartMap(map);
    } catch (err) {
      console.error("Load cart error", err);
    }
  };

  /* ================= LOAD WISHLIST ================= */
  const loadWishlist = async () => {
    if (!userId) return;

    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/wishlist/${userId}`
      );
      const data = await res.json();

      const map = {};
      data.forEach(item => {
        map[`${item.product_type}_${item.product_id}`] = true;
      });

      setWishlistMap(map);
    } catch (err) {
      console.error("Load wishlist error", err);
    }
  };

  useEffect(() => {
    loadCart();
    loadWishlist();
  }, [userId]);

  useEffect(() => {
    window.addEventListener("cartUpdated", loadCart);
    window.addEventListener("wishlistUpdated", loadWishlist);

    return () => {
      window.removeEventListener("cartUpdated", loadCart);
      window.removeEventListener("wishlistUpdated", loadWishlist);
    };
  }, []);

  /* ================= UPDATE QTY ================= */
  const updateQty = async (e, cartId, quantity) => {
    e.stopPropagation();
    if (quantity < 1) return;

    await fetch("https://api.mahayashada.org/api/cart/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartId, quantity })
    });
await loadCart();   // ✅ add this

window.dispatchEvent(new Event("cartUpdated"));
  };

  /* ================= ADD TO CART ================= */
  const addToCart = async (e, productId, productType) => {
    e.stopPropagation();

    if (!userId) {

  localStorage.setItem(
    "redirectAfterLogin",
    window.location.pathname
  );

  localStorage.setItem(
"redirectAfterLogin",
window.location.pathname
);

navigate("/user-login");

  return;
}

    await fetch("https://api.mahayashada.org/api/cart/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        bookId: productId,
        productType
      })
    });

   await loadCart();   // ✅ add this line

window.dispatchEvent(new Event("cartUpdated"));
showToast("✅ Product added to cart");
  };

  /* ================= REMOVE ITEM ================= */
  const removeItem = async (e, cartId) => {
    e.stopPropagation();

    await fetch(`https://api.mahayashada.org/api/cart/${cartId}`, {
      method: "DELETE"
    });

  await loadCart();   // ✅ add this

window.dispatchEvent(new Event("cartUpdated"));
  };

  /* ================= TOGGLE WISHLIST ================= */
const toggleWishlist = async (e, productId, productType) => {

  e.stopPropagation();

  if (!userId) {

    localStorage.setItem(
      "redirectAfterLogin",
      window.location.pathname
    );

    navigate("/user-login");

    return;
  }

  try {

    const key = `${productType}_${productId}`;
    const wasWishlisted = wishlistMap[key];

    const res = await fetch(
      "https://api.mahayashada.org/api/wishlist/toggle",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          bookId: productId,
          productType
        })
      }
    );

    if (!res.ok) {
      throw new Error("Wishlist update failed");
    }

    window.dispatchEvent(new Event("wishlistUpdated"));
    loadWishlist();

    showToast(
      wasWishlisted
        ? "💔 Product removed from wishlist"
        : "❤️ Product added to wishlist"
    );

  } catch (error) {

    showToast("⚠ Network error. Please check your internet connection");

  }

};

  const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  return (
    <>
      {toast && <div className={styles.toast}>{toast}</div>}

      <section className={styles.section}>
        <div className={styles.headerRow}>
          <h2 className={styles.heading}>{title}</h2>

        {title === "Similar Books" || title === "Similar Products" ? (

  <button
    onClick={() =>
      scrollRef.current.scrollBy({
        left: window.innerWidth * 0.9,
        behavior: "smooth"
      })
    }
    className={styles.viewMoreBtn}
  >
    See More →
  </button>

) : viewMoreLink ? (

  <button
    onClick={() => navigate(viewMoreLink)}
    className={styles.viewMoreBtn}
  >
    View More →
  </button>

) : null}
        </div>

 <div
  ref={scrollRef}
  className={
   title === "Similar Books" || title === "Similar Products" || viewMoreLink
      ? styles.scrollRow
      : styles.grid
  }
>
        {products.map((item) => {
           const discountValue =
  item.off_percent ?? item.discount ?? 0;

const discountedPrice =
  discountValue > 0
    ? Math.round(
        item.price - (item.price * discountValue) / 100
      )
    : item.price;

            const productType =
  item.product_type ||
  (item.main_category === "Stationery" ? "item" : "book");

          const cartItem =
  cartMap[`${productType}_${item.product_id || item.id}`];

            const isWishlisted =
  wishlistMap[`${productType}_${item.product_id || item.id}`];

            return (
              <div
                className={styles.card}
                key={item.id}
 onClick={() =>
  productType === "item"
    ? navigate(`/stationery/item/${item.id}`)   // ✅ FIXED
    : navigate(`/book/${item.id}`)
}
              >
                <div className={styles.imageBox}>
                <img
  src={
    item.image
      ? `https://api.mahayashada.org/uploads/${productType === "item" ? "items" : "books"}/${item.image}?v=${Date.now()}`
      : "/default.png"
  }
  alt=""
  onError={(e) => {
    e.target.src = "/default.png";
  }}
/>
                </div>

                <div className={styles.tags}>
  {productType === "item" ?  (
    <>
      <span className={styles.brandTag}>
        {item.brand}
      </span>

      <span className={styles.subTag}>
        {item.sub_category}
      </span>
    </>
  ) : (
    <>
      <span>
  {item.book_set ? `${item.book_set} Sets` : ""}
</span>

<span>
  {item.edition ? item.edition : ""}
</span>
    </>
  )}
</div>

                <h3 className={styles.title}>{item.name}</h3>

<div className={styles.rating}>
  {[...Array(parseInt(item.rating) || 0)].map((_, i) => (
    <img
      key={i}
      src="/icons/star.png"
      alt="star"
      className={styles.star}
    />
  ))}
</div>

                <div className={styles.priceRow}>
                  {(item.off_percent ?? item.discount) > 0 && (
                    <span className={styles.mrp}>₹ {formatPrice (item.price)}</span>
                  )}
                  <span className={styles.price}>₹ {formatPrice(discountedPrice)}</span>
                {(item.off_percent ?? item.discount) > 0 && (
  <span className={styles.off}>
    {(item.off_percent ?? item.discount)}% Off
  </span>
)}
                </div>

                {/* ================= STOCK MESSAGE ROW ================= */}

{isAdmin ? (
  <>
   {item.quantity <= 0 || cartItem?.qty >= item.quantity ? (
      <div className={styles.outStockAdmin}>
        ❌ Out of Stock
      </div>
    ) : item.quantity < 5 ? (
      <div className={styles.lowStockAdmin}>
        ⚠ Low Stock ({item.quantity})
      </div>
    ) : (
      <div className={styles.stockOk}>
        ✅ In Stock ({item.quantity})
      </div>
    )}

    <div className={styles.actions}>
      <button
        className={styles.editBtn}
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/admin/edit/${productType}/${item.id}`);
        }}
      >
        Edit
      </button>
    </div>
  </>
) : (
  <>
    {/* USER LOW STOCK MESSAGE (FULL ROW) */}
    {item.quantity > 0 && item.quantity < 5 && (
      <div className={styles.lowStock}>
        ⚠ Only {item.quantity} left
      </div>
    )}

    <div className={styles.actions}>
      {item.quantity <= 0 ? (
        <button className={styles.outOfStock} disabled>
          Out of Stock
        </button>
      ) : !cartItem ? (
        <button
          className={styles.cart}
          onClick={(e) =>
  addToCart(
    e,
    item.product_id || item.id,
    productType
  )
}
        >
          Add to Cart
        </button>
      ) : (
        <div className={styles.qtySmall}>
          <button
            onClick={(e) =>
              cartItem.qty === 1
                ? removeItem(e, cartItem.cartId)
                : updateQty(
                    e,
                    cartItem.cartId,
                    cartItem.qty - 1
                  )
            }
          >
            −
          </button>

          <span>{cartItem.qty}</span>

         <button
  disabled={cartItem.qty >= item.quantity}
  onClick={(e) =>
    updateQty(
      e,
      cartItem.cartId,
      cartItem.qty + 1
    )
  }
>
  +
</button>
        </div>
      )}

      <button
        className={`${styles.wishBtn} ${
          isWishlisted ? styles.wishActive : ""
        }`}
        onClick={(e) =>
        toggleWishlist(
  e,
  item.product_id || item.id,
  productType
)
        }
      >
        <span className={styles.heartIcon}>♥</span>
      </button>
    </div>
  </>
)}

      
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
