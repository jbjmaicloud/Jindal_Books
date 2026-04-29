import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminOrders.module.css";

const AdminTodayOrders = () => {

  const [orders, setOrders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState({});
  const [confirmBox, setConfirmBox] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {

    fetch("https://api.mahayashada.org/api/orders/admin/today-orders")
      .then(res => res.json())
      .then(data => setOrders(data));

  }, []);

  /* ================= CONFIRM ================= */
  const confirmStatusChange = (orderId, status) => {
    setPendingOrder({ orderId, status });
    setConfirmBox(true);
  };

  /* ================= UPDATE STATUS ================= */
  const updateStatus = async (orderId, status) => {

    try {

      const res = await fetch(
        `https://api.mahayashada.org/api/orders/admin/update-status/${orderId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status })
        }
      );

      if (!res.ok) return;

      await res.json();

      fetch("https://api.mahayashada.org/api/orders/admin/today-orders")
        .then(res => res.json())
        .then(data => setOrders(data));

      setSelectedStatus({});

    } catch (err) {
      console.log("Update error:", err);
    }

  };

  return (

    <div className={styles.wrapper}>

      {/* HEADER */}
      <div className={styles.titleRow}>

        <h2 className={styles.title}>Today's Orders</h2>

        <span
          className={styles.backArrow}
          onClick={() => navigate(-1)}
        >
          ←
        </span>

        <button
          className={styles.backBtn}
          onClick={() => navigate(-1)}
        >
          Back
        </button>

      </div>

      <div className={styles.tableContainer}>

        <table className={styles.table}>

          <thead>
            <tr>
              <th>Invoice</th>
              <th>User ID</th>
              <th>User Name</th>
              <th>Product</th>
              <th>Total</th>
              <th>Status</th>
              <th>Change</th>
              <th>Save</th>
              <th>All orders</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>

            {orders.map((order, index) => (

              <tr key={index}>

                {/* INVOICE */}
                <td
                  data-label="Invoice"
                  className={styles.invoiceLink}
                  onClick={() =>
                    navigate(`/admin-invoice/${order.order_id}`)
                  }
                >
                  {order.invoice_no}
                </td>

                {/* USER ID */}
                <td data-label="User ID">{order.user_id}</td>

                {/* USER NAME */}
                <td data-label="User Name">
                  {order.customer_name}
                </td>

                {/* PRODUCTS (COMBINED) */}
                <td data-label="Product">
                  {order.products}
                </td>


                {/* FINAL TOTAL */}
                <td data-label="Total">
                  ₹{order.final_amount}
                </td>

                {/* STATUS */}
                <td data-label="Status">
                  {order.order_status?.replace(/_/g, " ")}
                </td>

                {/* CHANGE */}
                <td data-label="Change">

                  <select
                    className={styles.statusSelect}
                    value={
                      selectedStatus[order.order_id] ||
                      order.order_status
                    }
                    onChange={(e) =>
                      setSelectedStatus({
                        ...selectedStatus,
                        [order.order_id]: e.target.value
                      })
                    }
                  >

                    <option value="PLACED">PLACED</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="OUT_FOR_DELIVERY">
                      OUT FOR DELIVERY
                    </option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>

                  </select>

                </td>

                {/* SAVE */}
                <td data-label="Save">

                  <button
                    className={styles.saveBtn}
                    disabled={
                      !selectedStatus[order.order_id] ||
                      selectedStatus[order.order_id] === order.order_status
                    }
                    onClick={() =>
                      confirmStatusChange(
                        order.order_id,
                        selectedStatus[order.order_id]
                      )
                    }
                  >
                    Save
                  </button>

                </td>

                {/* ALL ORDERS */}
                <td data-label="All Orders">

                  <button
                    className={styles.detailsBtn}
                    onClick={() =>
                      navigate(`/admin-user-orders/${order.user_id}`)
                    }
                  >
                    View All Orders
                  </button>

                </td>

                {/* DETAILS */}
                <td data-label="Details">

                  <button
                    className={styles.detailsBtn}
                    onClick={() =>
                      navigate(`/order-details/${order.order_id}`)
                    }
                  >
                    View Details
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

        {/* ================= CONFIRM BOX ================= */}

        {confirmBox && (

          <div className={styles.confirmOverlay}>

            <div className={styles.confirmBox}>

              <p>Are you sure you want to update order status?</p>

              <div className={styles.confirmButtons}>

                <button
                  className={styles.confirmYes}
                  onClick={() => {

                    updateStatus(
                      pendingOrder.orderId,
                      pendingOrder.status
                    );

                    setConfirmBox(false);
                    setPendingOrder(null);

                  }}
                >
                  Yes
                </button>

                <button
                  className={styles.confirmNo}
                  onClick={() => {
                    setConfirmBox(false);
                    setPendingOrder(null);
                  }}
                >
                  No
                </button>

              </div>

            </div>

          </div>

        )}

      </div>

    </div>

  );

};

export default AdminTodayOrders;