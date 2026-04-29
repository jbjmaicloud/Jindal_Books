import { useEffect, useState } from "react";
import styles from "../Styles/AdminPages.module.css";

const AdminRecentOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch("https://api.mahayashada.org/api/orders/admin/dashboard-data")
      .then(res => res.json())
      .then(data => setOrders(data.recentOrders));
  }, []);

  return (
   <div className={styles.pageWrapper}>
  <h2 className={styles.pageTitle}>Recent Orders</h2>

  <div className={styles.ordersContainer}>
    {orders.map(order => (
      <div key={order.order_id} className={styles.orderCard}>
        <div className={styles.orderInvoice}>
          Invoice: {order.invoice_no}
        </div>
        <div className={styles.orderAmount}>
          ₹ {order.final_amount}
        </div>
      </div>
    ))}
  </div>
</div>
  );
};

export default AdminRecentOrders;