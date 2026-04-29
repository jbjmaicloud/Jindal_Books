import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "../Styles/Payment.module.css";

const Payment = () => {
  const userId = localStorage.getItem("userId");
  const { state } = useLocation();
  const navigate = useNavigate();
  

const itemTotal = state?.itemTotal || 0;
const deliveryCharge = state?.deliveryCharge || 0;
const totalAmount = state?.totalAmount || 0;

const customerName = state?.customerName || "";
const customerAddress = state?.customerAddress || "";
const customerPhone = state?.customerPhone || "";

const country = state?.country || "";
const stateName = state?.state || "";
const district = state?.district || "";
const taluka = state?.taluka || "";
const city = state?.city || "";

  const [selected, setSelected] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlaceOrder = async () => {
    if(isProcessing) return;
setIsProcessing(true);

   if (!selected) {
  alert("Please select payment method");
  setIsProcessing(false);
  return;
}


    const res = await fetch(
      "https://api.mahayashada.org/api/orders/place",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
       body: JSON.stringify({

  userId,
  paymentType: selected,
  deliveryCharge,

  customerName,
  customerAddress,
  customerPhone,

  country,
  state: stateName,
  district,
  taluka,
  city,

  directBuyItem:
    JSON.parse(sessionStorage.getItem("directBuyItem"))

})
      }
    );

    const text = await res.text();

let data;

try {
  data = JSON.parse(text);
} catch {
  console.error("Server returned non JSON:", text);
  alert("Server error. Please try again.");
  return;
}

    if (res.ok) {

  // 🔥 IMPORTANT: refresh navbar cart count
  window.dispatchEvent(new Event("cartUpdated"));

  navigate(`/invoice/${data.orderId}`, {
  state: { showSuccess: true }
});
} else {
  setIsProcessing(false);
  alert("Order failed");
}
  };

  const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  return (
    <div className={styles.wrapper}>
      {/* LEFT SECTION */}
      <div className={styles.left}>
        <h2>Complete Payment</h2>

        <div className={styles.paymentContainer}>
          {/* Sidebar */}
          <div className={styles.sidebar}>
            {["UPI", "CARD", "NETBANKING"].map(
              (method) => (
                <div
                  key={method}
                  className={`${styles.method} ${
                    selected === method
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => setSelected(method)}
                >
                  {method}
                </div>
              )
            )}
          </div>

          {/* Content */}
          <div className={styles.content}>
            {selected === "UPI" && (
              <>
                <h3>Pay using UPI</h3>
                <input
                  placeholder="Enter UPI ID"
                  value={upiId}
                  onChange={(e) =>
                    setUpiId(e.target.value)
                  }
                />
                <button
  className={styles.payBtn}
  onClick={handlePlaceOrder}
  disabled={isProcessing}
>
  {isProcessing ? "Processing..." : `Pay ₹${totalAmount}`}
</button>
              </>
            )}

            {selected === "CARD" && (
              <>
                <h3>Credit / Debit Card</h3>
                <input
                  placeholder="Card Number"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(e.target.value)
                  }
                />
                <input placeholder="Expiry (MM/YY)" />
                <input placeholder="CVV" />
               <button
  className={styles.payBtn}
  onClick={handlePlaceOrder}
>
  Pay ₹ {formatPrice(totalAmount)}
</button>
              </>
            )}

            {selected === "NETBANKING" && (
              <>
                <h3>Net Banking</h3>
                <select>
                  <option>Select Bank</option>
                  <option>SBI</option>
                  <option>HDFC</option>
                  <option>ICICI</option>
                </select>
               <button
  className={styles.payBtn}
  onClick={handlePlaceOrder}
>
  Pay ₹ {formatPrice(totalAmount)}
</button>
              </>
            )}

            {selected === "COD" && (
              <>
              
               <button
  className={styles.payBtn}
  onClick={handlePlaceOrder}
  disabled={isProcessing}
>
  {isProcessing ? "Processing..." : "Place Order"}
</button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className={styles.right}>
        <h3>Price Details</h3>

        <div className={styles.row}>
  <span>Order Total</span>
  <span>₹ {formatPrice(itemTotal)}</span>
</div>

       <div className={styles.row}>
  <span>Delivery Charges</span>
  <span className={styles.free}>
    {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
  </span>
</div>

        <hr />

        <div className={styles.total}>
          <strong>Total</strong>
          <strong>₹ {formatPrice(totalAmount)}</strong>
        </div>
      </div>
    </div>
  );
};

export default Payment;