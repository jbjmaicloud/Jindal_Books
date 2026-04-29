import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "../Styles/MyOrders.module.css";

const MyOrders = () => {
  const userId = localStorage.getItem("userId");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelReason,setCancelReason] = useState({});
const [showCancel,setShowCancel] = useState({});

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }


    const fetchOrders = async () => {
      try {
        const res = await fetch(
          `https://api.mahayashada.org/api/orders/user/${userId}`
        );
        const data = await res.json();
        setOrders(data);
      } catch (err) {
        console.log("Fetch orders error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  const getStatusColor = (status) => {
    switch (status) {
      case "PLACED": return "#f59e0b";
      case "SHIPPED": return "#3b82f6";
      case "OUT_FOR_DELIVERY": return "#8b5cf6";
      case "DELIVERED": return "#16a34a";
      case "CANCELLED": return "#dc2626";
      default: return "#6b7280";
    }
  };


  const cancelItem = async (detailId) => {

const reason = cancelReason[detailId];

if(!reason){
alert("Please select cancel reason");
return;
}

try{

const res = await fetch(
`https://api.mahayashada.org/api/orders/user/cancel-item/${detailId}`,
{
method:"PUT",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({reason})
});

const data = await res.json();

alert(data.message);

window.location.reload();

}catch(err){
console.log(err);
}

};
  /* GROUP ORDERS */
 

  return (
    <div className={styles.wrapper}>
      

 <div className={styles.titleRow}>

<h2 className={styles.title}>All Orders</h2>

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
      {loading ? (
        <p className={styles.empty}>Loading...</p>
      ) : orders.length === 0 ? (
        <p className={styles.empty}>No Orders Found</p>
      ) : (
        orders.map((order, index) => (
          <div key={order.order_id} className={styles.orderCard}>

            {/* LEFT SIDE - FIRST PRODUCT ONLY */}
           <div className={styles.left}>
  <div className={styles.imageBox}>
    <img
      src={
        order.product_image
          ? `https://api.mahayashada.org/uploads/${
              order.product_type === "item" ? "items" : "books"
            }/${order.product_image}`
          : "/default.png"
      }
    />
  </div>

  <div className={styles.details}>
    <h4>{order.product_name}</h4>
    <p>Qty: {order.product_quantity}</p>

    <div className={styles.orderActions}>
      <Link to={`/invoice/${order.order_id}`} className={styles.link}>
        Invoice
      </Link>

      <Link to={`/order-tracking/${order.order_id}`} className={styles.link}>
        Track Order
      </Link>
    </div>
  </div>
</div>  {/* ← THIS WAS MISSING */}

{/* RIGHT SIDE */}
<div className={styles.right}>
              <p
                className={styles.status}
                style={{ color: getStatusColor(order.order_status) }}
              >
                ● {order.order_status?.replaceAll("_", " ")}
              </p>

              <p className={styles.orderDate}>
                Invoice: {order.invoice_no}
              </p>

              <p className={styles.orderDate}>
                Order Date: {order.order_date}
              </p>

              {order.order_status === "DELIVERED" ? (
                <p className={styles.deliveryText}>
                  Delivered on {order.delivery_date || "—"}
                </p>
              ) : (
                <p className={styles.deliveryText}>
                  Expected Delivery: {order.delivery_date || "Updating soon"}
                </p>
              )}

              <p className={styles.orderDate}>
                Payment: {order.payment_type}
              </p>

             <p className={styles.price}>
  Item Amount: ₹{order.total_amount}
</p>

              {order.order_status === "PLACED" && (

<div style={{marginTop:"10px"}}>

<select
value={cancelReason[order.order_detail_id] || ""}
onChange={(e)=>{
setCancelReason({
...cancelReason,
[order.order_detail_id]:e.target.value
});

setShowCancel({
...showCancel,
[order.order_detail_id]:true
});
}}
>

<option value="">Select Cancel Reason</option>
<option value="Ordered by mistake">Ordered by mistake</option>
<option value="Found cheaper elsewhere">Found cheaper elsewhere</option>
<option value="Delivery taking too long">Delivery taking too long</option>

</select>

{showCancel[order.order_detail_id] && (

<button
style={{
marginLeft:"10px",
background:"#dc2626",
color:"#fff",
border:"none",
padding:"6px 12px",
borderRadius:"6px",
cursor:"pointer"
}}
onClick={()=>cancelItem(order.order_detail_id)}
>
Cancel Order
</button>

)}

</div>

)}

            </div>

          </div>
        ))
      )}
    </div>
  );
};

export default MyOrders;