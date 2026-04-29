import { useEffect, useState } from "react";
import styles from "../Styles/AdminPages.module.css";

const AdminTodaySales = () => {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch("https://api.mahayashada.org/api/orders/admin/dashboard-data")
      .then(res => res.json())
      .then(data => setTotal(data.todayTotal));
  }, []);

    
  return (
    <div className={styles.pageWrapper}>
  <h2 className={styles.pageTitle}>Today's Total Sales</h2>
  <div className={styles.salesCard}>
    ₹ {total}
  </div>
</div>
  );
};

export default AdminTodaySales;