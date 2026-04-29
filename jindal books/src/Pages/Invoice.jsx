import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import styles from "../Styles/Invoice.module.css";
import html2pdf from "html2pdf.js";

/* ================= AMOUNT TO WORDS (INDIAN SYSTEM) ================= */
const numberToWords = (num) => {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five",
    "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen",
    "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty",
    "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  const convertBelowThousand = (n) => {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  };

  if (num === 0) return "Zero";

  let result = "";
  let crore = Math.floor(num / 10000000);
  num %= 10000000;

  let lakh = Math.floor(num / 100000);
  num %= 100000;

  let thousand = Math.floor(num / 1000);
  num %= 1000;

  if (crore) result += convertBelowThousand(crore) + " Crore ";
  if (lakh) result += convertBelowThousand(lakh) + " Lakh ";
  if (thousand) result += convertBelowThousand(thousand) + " Thousand ";
  if (num) result += convertBelowThousand(num);

  return result.trim();
};
/* =================================================================== */


const Invoice = () => {
const location = useLocation();
const showSuccess = location.state?.showSuccess;

  const { orderId } = useParams();
  const [invoice, setInvoice] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await fetch(`https://api.mahayashada.org/api/orders/${orderId}`);
        const data = await res.json();
        setInvoice(data || []);
      } catch (err) {
        console.error("Invoice fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [orderId]);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading invoice...</p>;
  }

  if (!invoice.length) {
    return <p style={{ textAlign: "center" }}>No invoice found</p>;
  }

  const order = invoice[0];
  const itemsTotal = invoice
.filter(item => item.order_status !== "CANCELLED")
.reduce((sum, item) => sum + Number(item.total_amount), 0);

const deliveryCharge = order.delivery_charge || 0;

const activeTotal = itemsTotal + deliveryCharge;
  const allCancelled = invoice.every(
(item)=>item.order_status === "CANCELLED"
);

const hasCancelled = invoice.some(
(item)=>item.order_status === "CANCELLED"
);

 const orderDate = order.order_date;

  const downloadPDF = () => {
    const safeName = order.customer_name
      ?.toLowerCase()
      .replace(/\s+/g, "-");

    html2pdf()
      .from(document.getElementById("invoice-pdf"))
      .save(`${safeName}-invoice.pdf`);
  };

  /* ================= ORDER STATUS TEXT ================= */
  const getOrderStatusText = (status) => {
    switch (status) {
      case "PLACED":
        return "🟡 Order Placed";
      case "SHIPPED":
        return "🚚 Shipped";
      case "OUT_FOR_DELIVERY":
        return "📦 Out for Delivery";
      case "DELIVERED":
        return "✅ Delivered";
      case "CANCELLED":
        return "❌ Cancelled";
      default:
        return status;
    }
  };

  const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};
  /* ===================================================== */

  return (
    
    <div className={styles.page}>
      {showSuccess && (
  <div style={{
    background: "#22c55e",
    color: "white",
    padding: "12px",
    textAlign: "center",
    marginBottom: "15px",
    borderRadius: "6px"
  }}>
    🎉 Order Placed Successfully
  </div>
)}
      <div id="invoice-pdf" className={styles.invoice}>

{hasCancelled && (
<div style={{
background:"#ef4444",
color:"#fff",
padding:"12px",
textAlign:"center",
marginBottom:"15px",
borderRadius:"6px",
fontWeight:"600"
}}>
❌ This order contains cancelled item(s)
</div>
)}
        
        {/* ================= HEADER ================= */}
        <div className={styles.header}>

          <div className={styles.left}>
            <h4>Supplier</h4>
            <p>Jindal Stationers</p>
            <p>Pune, India</p>
          </div>

          <div className={styles.middle}>
            <h4>Invoice To</h4>
            <p>{order.customer_name}</p>
            <p>{order.customer_address}</p>
            <p>{order.customer_phone}</p>
          </div>

          <div className={styles.invoiceDetails}>
            <h4>Invoice Details</h4>
            <p><strong>Date:</strong> {orderDate}</p>
            <p><strong>Invoice No:</strong> {order.invoice_no}</p>
          </div>

          <div className={styles.right}>
            <h1>JINDAL STATIONERS</h1>
          </div>

        </div>

        {/* ================= TABLE ================= */}
        <table className={styles.table}>
          <thead>
            <tr>
              <th>*</th>
              <th>Product</th>
              <th>Rate</th>
              <th>Offer Price</th>
              <th>Qty</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            {invoice.map((item) => (
              <tr key={item.serial_no}>
                <td>{item.serial_no}</td>
                <td style={{
color: item.order_status === "CANCELLED" ? "red" : "black",
fontWeight: item.order_status === "CANCELLED" ? "600" : "normal"
}}>
{item.product_name}

{item.order_status === "CANCELLED" && (
<span style={{
color:"red",
marginLeft:"10px",
fontWeight:"600"
}}>
(CANCELLED)
</span>
)}

</td>
                <td>₹ {item.product_rate}</td>
                <td style={{ color: "#15803d", fontWeight: 600 }}>
                  ₹ {item.discounted_amount || item.product_rate}
                </td>
                <td>{item.product_quantity}</td>
                <td>₹ {item.total_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ================= SUMMARY ================= */}
        <div className={styles.bottom}>
          <div>
            <p><strong>Payment Method:</strong> {order.payment_type}</p>
            <p><strong>Payment Status:</strong> {order.payment_status}</p>
            <p>
            <strong>Order Status:</strong>{" "}
{order.invoice_status === "DELIVERED"
? "✅ Delivered"
: allCancelled
? "❌ Cancelled"
: "🟡 Order Placed"}
            </p>
          </div>

          <div className={styles.totals}>
            
            <p>
Delivery Charge: {deliveryCharge === 0 ? "FREE" : `₹ ${deliveryCharge}`}
</p>
            <strong>Grand Total: ₹ {formatPrice(activeTotal)}</strong>
            <p className={styles.amountWords}>
              Rupees {numberToWords(Math.round(activeTotal))} Only
            </p>
            
          </div>
        </div>

      </div>

      {/* ================= PDF BUTTON ================= */}
      <div className={styles.actions}>
        <button onClick={downloadPDF}>
          ⬇ Download Invoice
        </button>
      </div>
    </div>
  );
};

export default Invoice;