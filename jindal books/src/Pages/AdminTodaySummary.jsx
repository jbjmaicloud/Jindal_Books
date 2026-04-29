import { useEffect, useState } from "react";
import styles from "../Styles/AdminOrders.module.css";
import { useNavigate } from "react-router-dom";

const AdminTodaySummary = () => {

  const [totalOrders,setTotalOrders] = useState(0);
  const [totalSales,setTotalSales] = useState(0);
  const [orders,setOrders] = useState([]);

  const navigate = useNavigate();

  useEffect(()=>{

    // SUMMARY
    fetch("https://api.mahayashada.org/api/orders/admin/today-summary")
    .then(res=>res.json())
    .then(data=>{
      setTotalOrders(data.delivered_orders || 0);
      setTotalSales(data.delivered_sales || 0);
    });

    // TODAY DELIVERED ORDERS
    fetch("https://api.mahayashada.org/api/orders/admin/today-delivered")
    .then(res=>res.json())
    .then(data=>{
      setOrders(data || []);
    });

  },[]);

  return(

    <div className={styles.wrapper}>

      {/* HEADER */}
      <div className={styles.titleRow}>
        <h2 className={styles.title}>Today's Orders Summary</h2>

        <span className={styles.backArrow} onClick={()=>navigate(-1)}>
          ←
        </span>

        <button className={styles.backBtn} onClick={()=>navigate(-1)}>
          Back
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className={styles.summaryContainer}>

        <div className={styles.summaryCard}>
          <h3>Total Orders Today</h3>
          <p>{totalOrders}</p>
        </div>

        <div className={styles.summaryCard}>
          <h3>Total Sales Today</h3>
          <p>₹ {totalSales}</p>
        </div>

      </div>

      {/* TABLE */}
      <div className={styles.tableContainer}>

        <h3 className={styles.tableTitle}>
          Today's Delivered Orders
        </h3>

        <table className={styles.table}>

          <thead>
            <tr>
              <th>Sr.</th>
              <th>Order ID</th>
              <th>User ID</th>
              <th>User Name</th>
              <th>Invoice</th>
              <th>Total</th>
              <th>Details</th>
              <th>Invoice</th>
            </tr>
          </thead>

          <tbody>

            {orders.length === 0 && (
              <tr>
                <td colSpan="8" style={{textAlign:"center"}}>
                  No delivered orders today
                </td>
              </tr>
            )}

            {orders.map((o,index)=>(
              <tr key={index}>

                <td>{index+1}</td>

                <td>{o.order_id}</td>

                <td>{o.user_id}</td>

                <td
                  className={styles.userNameLink}
                  onClick={()=>navigate(`/admin-user-orders/${o.user_id}`)}
                >
                  {o.customer_name}
                </td>

                <td>{o.invoice_no}</td>

                <td>₹ {o.final_amount}</td>

                <td>
                  <button
                    className={styles.detailsBtn}
                    onClick={()=>navigate(`/order-details/${o.order_id}`)}
                  >
                    View Details
                  </button>
                </td>

                <td>
                  <button
                    className={styles.detailsBtn}
                    onClick={()=>navigate(`/admin-invoice/${o.order_id}`)}
                  >
                    View Invoice
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>

  )

}

export default AdminTodaySummary;