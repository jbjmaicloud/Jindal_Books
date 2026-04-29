import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminDashboardHome.module.css";
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaBoxOpen,
  FaShoppingCart,
  FaUserShield,
} from "react-icons/fa";

const AdminDashboardHome = () => {

  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    recentOrders: [],
    todayTotal: 0,
    lowStock: []
  });

  const [todaySummary, setTodaySummary] = useState({
    delivered_orders: 0,
    delivered_sales: 0
  });

  /* ================= DASHBOARD DATA LOAD ================= */

  useEffect(() => {

const loadDashboard = async () => {

try {

const dashRes = await fetch(
"https://api.mahayashada.org/api/orders/admin/dashboard-data"
);

const dashData = await dashRes.json();

setDashboardData(dashData);


const sumRes = await fetch(
"https://api.mahayashada.org/api/orders/admin/today-summary"
);

const sumData = await sumRes.json();

setTodaySummary(sumData);

} catch (err) {

console.log("Dashboard load error:", err);

}

};

/* first load */
loadDashboard();

/* listen for stock update */
window.addEventListener("stockUpdated", loadDashboard);

return () => {
window.removeEventListener("stockUpdated", loadDashboard);
};

}, []);
  
  return (
    <section className={styles.dashboardSection}>
      <h2 className={styles.heading}>Admin Dashboard</h2>
      <p className={styles.subheading}>
        Manage your store operations easily
      </p>

      <div className={styles.grid}>


<div
  className={`${styles.card} ${styles.dark}`}
  onClick={() => navigate("/admin-today-summary")}
>
  <div className={styles.icon}>💰</div>
  <h4>Today's Sales Summary</h4>
  <h3>₹ {todaySummary.delivered_sales}</h3>
  <p>{todaySummary.delivered_orders} Orders Delivered</p>
</div>



<div className={`${styles.card} ${styles.lime}`}
 onClick={()=>navigate("/admin-today-orders")}
>
 <div className={styles.icon}>📅</div>
 <h4>Today's Orders</h4>
 <h3>View Orders</h3>
</div>

 {/* 7️⃣ Low Stock */}
        <div
          className={`${styles.card} ${styles.red}`}
          onClick={() => navigate("/admin-low-stock")}
        >
          <div className={styles.icon}>⚠️</div>
          <h4>Low Stock Alert</h4>
         <h3>{dashboardData.lowStock.length} Items</h3>
        </div>
        
        {/* 1️⃣ Add Product */}
        <div
          className={`${styles.card} ${styles.green}`}
          onClick={() => navigate("/add-product")}
        >
          <div className={styles.icon}><FaPlus /></div>
          <h4>Add Product</h4>
          <h3>Manage Inventory</h3>
        </div>

        {/* 2️⃣ Manage Products */}
       {/* 2️⃣ Manage Products */}
<div
  className={`${styles.card} ${styles.blue}`}
 onClick={() => navigate("/")}
>
  <div className={styles.icon}><FaBoxOpen /></div>
  <h4>Manage Products</h4>
  <h3>View / Edit</h3>
</div>

        {/* 3️⃣ All Users */}
        <div
          className={`${styles.card} ${styles.orange}`}
          onClick={() => navigate("/orders-admin")}
        >
          <div className={styles.icon}><FaShoppingCart /></div>
          <h4>All Users</h4>
          <h3>Manage Customers</h3>
        </div>

        {/* 4️⃣ Admin Profile */}
        <div
          className={`${styles.card} ${styles.purple}`}
          onClick={() => navigate("/admin-account")}
        >
          <div className={styles.icon}><FaUserShield /></div>
          <h4>Admin Profile</h4>
          <h3>Account Settings</h3>
        </div>

      
        {/* 6️⃣ invoice Orders */}
        <div
  className={`${styles.card} ${styles.pink}`}
  onClick={() => navigate("/admin-all-invoices")}
>
  <div className={styles.icon}>📄</div>
  <h4>All Invoices</h4>
  <h3>View Invoices</h3>
</div>

     {/* 8️⃣ All Orders */}
<div className={`${styles.card} ${styles.violet}`}
 onClick={() => navigate("/admin-all-orders")}
>  
  <div className={styles.icon}>📦</div>
  <h4>All Orders</h4>
  <h3>Manage Orders</h3>
</div>


</div>

      

    </section>
  );
};

export default AdminDashboardHome;