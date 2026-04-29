import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import styles from "../Styles/OrderDetails.module.css";
import { useNavigate } from "react-router-dom";

const OrderDetails = () => {

  const { orderId } = useParams();
  const [orderData, setOrderData] = useState([]);
  const [loading, setLoading] = useState(true);
const navigate = useNavigate();
  useEffect(() => {

    const fetchDetails = async () => {

      try {

        const res = await fetch(
          `https://api.mahayashada.org/api/orders/${orderId}`
        );

        const data = await res.json();

        setOrderData(data);

      } catch (err) {

        console.log("Order details error:", err);

      } finally {

        setLoading(false);
      }

    };

    fetchDetails();

  }, [orderId]);

  if (loading) return <p className={styles.loading}>Loading...</p>;

  if (!orderData.length)
    return <p className={styles.loading}>No order found</p>;

  const order = orderData[0];

  return (

    <div className={styles.wrapper}>

      {/* TITLE */}
     
     <div className={styles.titleRow}>

<div className={styles.leftControls}>
<span
className={styles.backArrow}
onClick={()=>navigate(-1)}
>
←
</span>

<button
className={styles.backBtn}
onClick={()=>navigate(-1)}
>
Back
</button>
</div>

<h2 className={styles.title}>
Order Details – {order.customer_name} (User ID: {order.user_id})
</h2>

</div>

      {/* ORDER INFO */}
     {/* ORDER INFO + ADDRESS ROW */}

<div className={styles.infoRow}>

  {/* LEFT SIDE ORDER INFO */}
  <div className={styles.orderInfo}>

    <p><strong>Invoice:</strong> {order.invoice_no}</p>

    <p><strong>Status:</strong> {order.order_status}</p>

    <p><strong>Payment:</strong> {order.payment_type}</p>

    <p><strong>Total Amount:</strong> ₹{order.final_amount}</p>

    <p>
      <strong>
        <Link
          to={`/tracking/${order.order_id}`}
          style={{ color: "#2563eb" }}
        >
          Track Shipment
        </Link>
      </strong>
    </p>

  </div>

  {/* RIGHT SIDE ADDRESS (ONLY ONCE) */}

  <div className={styles.addressTop}>

    <h4>Delivery Address</h4>

    <p>{order.customer_name}</p>

    <p>{order.customer_address}</p>

    <p>{order.customer_phone}</p>

  </div>

</div>
      {/* PRODUCTS */}

      {orderData.map((item) => (

        <div key={item.serial_no} className={styles.card}>

          {/* LEFT SIDE */}

          <div className={styles.left}>

            <div className={styles.imageBox}>

              <img
                src={
                  item.product_image
                    ? `https://api.mahayashada.org/uploads/${
                        item.product_type === "item"
                          ? "items"
                          : "books"
                      }/${item.product_image}`
                    : "/default.png"
                }
                
              />

            </div>

            <div className={styles.details}>

              <h3>{item.product_name}</h3>

              <p>Quantity: {item.product_quantity}</p>

              <p>Price: ₹{item.discounted_amount}</p>

              <p>Deliver On: {order.order_date}</p>

            </div>

          </div>

          {/* RIGHT SIDE ADDRESS */}

          

        </div>

      ))}

    </div>

  );

};

export default OrderDetails;