import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductSection from "../Components/ProductSection";
import styles from "../Styles/BookDetails.module.css";

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
const [showFullDesc, setShowFullDesc] = useState(false);
  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [cartItem, setCartItem] = useState(null); // ✅ controls +/− UI
  const userId = localStorage.getItem("userId");

  /* ================= FETCH BOOK ================= */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    fetch(`https://api.mahayashada.org/api/books/${id}`)
      .then(res => res.json())
      .then(data => setBook(data))
      .catch(() => setBook(null));
  }, [id]);

  /* ================= FETCH RELATED ================= */
  /* ================= FETCH RELATED ================= */
useEffect(() => {
  if (!book) return;

  fetch(`https://api.mahayashada.org/api/books/related/${book.id}`)
    .then(res => res.json())
    .then(data => setRelated(data || []));
}, [book]);

  /* ================= LOAD CART ITEM (ON PAGE LOAD) ================= */
 /* ================= LOAD CART ITEM (SYNC WITH HOME + NAVBAR) ================= */
useEffect(() => {
  if (!userId || !book) return;

  const loadCartItem = async () => {
    const res = await fetch(`https://api.mahayashada.org/api/cart/${userId}`);
    const data = await res.json();

    const found = data.find(
      item =>
        item.product_id === book.id &&
        item.product_type === "book"
    );

    setCartItem(found || null);
  };

  loadCartItem();

  // ✅ listen for cart updates from Home / Cart / Navbar
  window.addEventListener("cartUpdated", loadCartItem);

  return () =>
    window.removeEventListener("cartUpdated", loadCartItem);

}, [userId, book]);

  if (!book) return <h2 className={styles.loading}>Loading...</h2>;

  const adminId = sessionStorage.getItem("adminId");
const isAdmin = !!adminId;
  const finalPrice = Math.round(
    book.price - (book.price * book.off_percent) / 100
  );

  /* ================= CART ACTIONS ================= */

  // ✅ ADD TO CART (INSTANT UI)
  const addToCart = async () => {
    if (!userId) {
      navigate("/user-login");
      return;
    }

    const res = await fetch("https://api.mahayashada.org/api/cart/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ 
  userId, 
  bookId: book.id,
  productType: "book"   // 🔥 ADD THIS LINE
})
    });

    const data = await res.json(); // expects { cartId }

    // ⭐ instant UI update
   if (data.cartId) {
  setCartItem({
    cart_id: data.cartId,
    quantity: 1
  });
}
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // ✅ UPDATE QUANTITY (INSTANT UI)
  const updateQty = async (cartId, quantity) => {
  if (quantity < 1) return;

  await fetch("https://api.mahayashada.org/api/cart/update", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cartId, quantity })
  });

  setCartItem({ ...cartItem, quantity });

  window.dispatchEvent(new Event("cartUpdated"));
};

  // ✅ REMOVE ITEM (INSTANT UI)
  const removeItem = async (cartId) => {
  await fetch(`https://api.mahayashada.org/api/cart/${cartId}`, {
    method: "DELETE"
  });

  setCartItem(null);

  // ✅ force navbar refresh AFTER backend update completes
  
window.dispatchEvent(new Event("cartUpdated"));
};


const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  return (
  <div className={styles.page} key={id}>

    {/* MOBILE TITLE (visible only on mobile) */}
   

    <div className={styles.top}>

      {/* LEFT COLUMN */}
      <div className={styles.left}>
        <img
          src={
            book.image
              ? `https://api.mahayashada.org/uploads/books/${book.image}?v=${Date.now()}`
              : "/default.png"
          }
          alt={book.name}
        />
      </div>

      {/* RIGHT COLUMN */}
      <div className={styles.right}>

        {/* DESKTOP TITLE ONLY */}
        <h1 className={styles.title}>{book.name}</h1>

        <div className={styles.ratingRow}>
          ⭐ {book.rating} <span>({book.rating_count || 1245} ratings)</span>
        </div>

        <div className={styles.priceBox}>
          <span className={styles.price}>₹ {formatPrice(finalPrice)}</span>
          <span className={styles.mrp}>₹ {formatPrice(book.price)}</span>
          <span className={styles.off}>{book.off_percent}% OFF</span>
        </div>

        {/* DELIVERY */}
        <div className={styles.deliveryCard}>

          <div className={styles.deliveryRow}>
            🚚 Estimated Delivery: 3–8 days
          </div>

          <div className={styles.deliveryRow}>
            🏬 Fulfilled by Jindal Stationers
          </div>
        </div>

        {/* ICON STRIP */}
        <div className={styles.iconStrip}>
          <div className={styles.iconItem}>🔄 No Return Policy</div>
          <div className={styles.iconItem}>💳 NO COD Only Prepaid</div>
          <div className={styles.iconItem}>✔️ Jindal Book depot Assured</div>
        </div>

        {/* BUTTONS */}
        <div className={styles.buttons}>
{book.quantity > 0 && book.quantity < 5 && (
  <div className={styles.lowStock}>
    ⚠ Only {book.quantity} left
  </div>
)}
          {book.quantity <= 0 || cartItem?.quantity >= book.quantity ? (

            <button className={styles.outOfStock} disabled>
              Out of Stock
            </button>

          ) : !cartItem ? (

            <button className={styles.cartBtn} onClick={addToCart}>
              Add to Cart
            </button>

          ) : (

            <div className={styles.qtySmall}>
              <button
                onClick={() =>
                  cartItem.quantity === 1
                    ? removeItem(cartItem.cart_id)
                    : updateQty(cartItem.cart_id, cartItem.quantity - 1)
                }
              >
                −
              </button>

              <span>{cartItem.quantity}</span>

              <button
                onClick={() =>
                  updateQty(cartItem.cart_id, cartItem.quantity + 1)
                }
              >
                +
              </button>
            </div>

          )}

          <button
            className={styles.buyBtn}
            onClick={async () => {

 if (!userId) {

  localStorage.setItem(
    "redirectAfterLogin",
    window.location.pathname
  );

  navigate("/user-login");
  return;
}

  // 🔥 first add item to cart
// ✅ only add item if not already in cart
if (!cartItem) {

  await fetch(
    "https://api.mahayashada.org/api/cart/add",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        bookId: book.id,
        productType: "book"
      })
    }
  );

}
  window.dispatchEvent(new Event("cartUpdated"));

  // 🔥 mark buy-now mode
  sessionStorage.setItem("buyNowMode", "true");

  navigate("/checkout");

}}
          >
            Buy Now
          </button>

        </div>

        {/* PRODUCT HIGHLIGHTS */}
        <div className={styles.section}>
          <h2>Product highlights</h2>

          <div className={styles.highlightGrid}>
            <div><span>Author</span><p>{book.author}</p></div>
            <div><span>Publisher</span><p>{book.publisher}</p></div>
            <div><span>Language</span><p>{book.language}</p></div>
            <div><span>Pages</span><p>{book.pages}</p></div>
            <div><span>Edition</span><p>{book.edition}</p></div>
            <div><span>Category</span><p>{book.category}</p></div>
          </div>
        </div>

      </div>
    </div>

    {/* DESCRIPTION BEFORE SIMILAR BOOKS */}
    <div className={styles.section}>
  <h2>Description</h2>

  <div className={styles.descWrapper}>

    <p
      className={
        showFullDesc
          ? styles.descriptionExpanded
          : styles.descriptionCollapsed
      }
    >
      {book.description}
    </p>

    {!showFullDesc && (
      <span
        className={styles.readMoreOverlay}
        onClick={() => setShowFullDesc(true)}
      >
        Read more
      </span>
    )}

  </div>

  {showFullDesc && (
    <span
      className={styles.readMoreBtn}
      onClick={() => setShowFullDesc(false)}
    >
      Read less
    </span>
  )}

</div>

    <ProductSection title="Similar Books" products={related} />

  </div>
);
};

export default BookDetails;
