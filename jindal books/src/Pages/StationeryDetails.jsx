import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductSection from "../Components/ProductSection";
import styles from "../Styles/StationeryDetails.module.css";

const StationeryDetails = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [cartItem, setCartItem] = useState(null);

  const userId = localStorage.getItem("userId");
  const adminId = sessionStorage.getItem("adminId");
const isAdmin = !!adminId;


  /* ================= FETCH SINGLE ITEM ================= */

  useEffect(() => {

    window.scrollTo({ top: 0, behavior: "smooth" });

    fetch(`https://api.mahayashada.org/api/stationery/item/${id}`)
      .then(res => res.json())
      .then(data => setItem(data))
      .catch(() => setItem(null));

  }, [id]);


  /* ================= FETCH RELATED ITEMS ================= */

  useEffect(() => {

    if (!item) return;

    fetch(
      `https://api.mahayashada.org/api/stationery/related/${item.item_type}/${item.id}`
    )
      .then(res => res.json())
      .then(data => setRelated(data || []));

  }, [item]);


  /* ================= LOAD CART ================= */
useEffect(() => {

  if (!userId || !item) return;

  const loadCartItem = async () => {

    const res = await fetch(
      `https://api.mahayashada.org/api/cart/${userId}`
    );

    const data = await res.json();

    const found = data.find(
      c =>
        c.product_type === "item" &&
        c.product_id === item.id
    );

    setCartItem(found || null);

  };

  loadCartItem();

  window.addEventListener("cartUpdated", loadCartItem);

  return () =>
    window.removeEventListener("cartUpdated", loadCartItem);

}, [userId, item]);


  if (!item) return <h2 className={styles.loading}>Loading...</h2>;


  const finalPrice = Math.round(
    item.price - (item.price * item.discount) / 100
  );


  /* ================= ADD TO CART ================= */

  const addToCart = async () => {

   if (!userId) {

  localStorage.setItem(
    "redirectAfterLogin",
    window.location.pathname
  );

  navigate("/user-login");
  return;
}

    const res = await fetch(
      "https://api.mahayashada.org/api/cart/add",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          bookId: item.id,
          productType: "item"
        })
      }
    );

    const data = await res.json();

   if (data.cartId) {
  setCartItem({
    cart_id: data.cartId,
    quantity: 1
  });
}

    window.dispatchEvent(new Event("cartUpdated"));

  };


  /* ================= UPDATE QTY ================= */

  const updateQty = async (cartId, quantity) => {

    if (quantity < 1) return;

    await fetch(
      "https://api.mahayashada.org/api/cart/update",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId, quantity })
      }
    );

    setCartItem({ ...cartItem, quantity });

    window.dispatchEvent(new Event("cartUpdated"));

  };


  /* ================= BUY NOW ================= */

  const buyNow = async () => {

  if (!userId) {
    navigate("/user-login");
    return;
  }

  // ✅ only add item if not already in cart
  if (!cartItem) {

    await fetch(
      "https://api.mahayashada.org/api/cart/add",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          bookId: item.id,
          productType: "item"
        })
      }
    );

  }

  window.dispatchEvent(new Event("cartUpdated"));

  sessionStorage.setItem("buyNowMode", "true");

  navigate("/checkout");

};

  /* ================= REMOVE ITEM ================= */

  const removeItem = async (cartId) => {

    await fetch(
      `https://api.mahayashada.org/api/cart/${cartId}`,
      { method: "DELETE" }
    );

    setCartItem(null);

    window.dispatchEvent(new Event("cartUpdated"));

  };

  const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  /* ================= UI ================= */

  return (

  <div className={styles.container}>

    <div className={styles.wrapper}>

      {/* IMAGE */}
      <div className={styles.imageBox}>

        <img
          src={
            item.image
              ? `https://api.mahayashada.org/uploads/items/${item.image}`
              : "/default.png"
          }
          alt={item.name || item.item_type}
          onError={(e) => (e.target.src = "/default.png")}
        />

      </div>


      {/* DETAILS */}
      <div className={styles.details}>

        <h1 className={styles.title}>
          {item.name || item.item_type}
        </h1>


        {/* PRICE */}
        <div className={styles.priceRow}>

          <span className={styles.price}>
            ₹ {formatPrice(finalPrice)}
          </span>

          <span className={styles.mrp}>
            ₹ {formatPrice(item.price)}
          </span>

          <span className={styles.discount}>
            {item.discount}% OFF
          </span>

        </div>


        {/* INFO */}
        <p className={styles.info}>
          <strong>Brand:</strong> {item.brand}
        </p>

        <p className={styles.info}>
          <strong>Category:</strong> {item.sub_category}
        </p>


        {/* BUTTONS */}
        <div className={styles.buttons}>

          {item.quantity > 0 && item.quantity < 5 && (
            <div className={styles.lowStock}>
              ⚠ Only {item.quantity} left
            </div>
          )}

          {isAdmin ? (

            <button
              className={styles.editBtn}
              onClick={() =>
                navigate(`/admin/edit/item/${item.id}`)
              }
            >
              Edit
            </button>

          ) : item.quantity <= 0 ? (

            <button
              className={styles.outOfStock}
              disabled
            >
              Out of Stock
            </button>

          ) : !cartItem ? (

            <button
              className={styles.cartBtn}
              onClick={addToCart}
            >
              Add to Cart
            </button>

          ) : cartItem.quantity >= item.quantity ? (

            <button
              className={styles.outOfStock}
              disabled
            >
              Out of Stock
            </button>

          ) : (

            <>
              {/* QTY SELECTOR */}
              <div className={styles.qtySmall}>

                <button
                  onClick={() =>
                    cartItem.quantity === 1
                      ? removeItem(cartItem.cart_id)
                      : updateQty(
                          cartItem.cart_id,
                          cartItem.quantity - 1
                        )
                  }
                >
                  −
                </button>

                <span>{cartItem.quantity}</span>

                <button
                  disabled={
                    cartItem.quantity >= item.quantity
                  }
                  onClick={() =>
                    updateQty(
                      cartItem.cart_id,
                      cartItem.quantity + 1
                    )
                  }
                >
                  +
                </button>

              </div>

              <button
                className={styles.buyBtn}
                onClick={buyNow}
              >
                Buy Now
              </button>
            </>

          )}

        </div>

      </div>

    </div>


    {/* RELATED PRODUCTS */}
    <ProductSection
      title="Similar Products"
      products={related}
    />

  </div>

);

};

export default StationeryDetails;