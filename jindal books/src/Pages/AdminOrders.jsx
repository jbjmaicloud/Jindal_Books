import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminOrders.module.css";

const AdminOrders = () => {

  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const res = await fetch("https://api.mahayashada.org/api/orders/admin/all");
      const data = await res.json();
      setOrders(data || []);
    } catch (err) {
      console.log("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();

    fetch("https://api.mahayashada.org/api/orders/admin/mark-seen", {
      method: "PUT"
    });
  }, []);

  /* ================= FILTER ================= */

  const filteredOrders = orders.filter((order) => {

    const term = searchTerm.trim().toLowerCase();

    const matchesSearch =
      order.customer_name?.toLowerCase().includes(term) ||
      order.customer_phone?.includes(term) ||
      order.user_id?.toString().includes(term);

    return matchesSearch;
  });

  return (
    <div className={styles.wrapper}>
  <div className={styles.titleRow}>
    <h2 className={styles.title}>All Users</h2>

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

  {/* ===== SEARCH ONLY (DATE REMOVED) ===== */}
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      marginBottom: "20px"
    }}
  >
    <div className={styles.filterSection}>
      <input
        type="text"
        placeholder="Search User ID, Name, Mobile..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className={styles.searchInput}
      />
    </div>
  </div>

  {/* ===== TABLE ===== */}
  <div className={styles.tableContainer}>
    <table className={styles.table}>
      <thead>
        <tr>
          <th>User ID</th>
          <th>Name</th>
          <th>Mobile</th>
          <th>Address</th>
          <th>Total Orders</th>
          <th>View Orders</th>
        </tr>
      </thead>

      <tbody>
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <tr key={order.user_id}>
              <td data-label="User ID">
                {order.user_id}
              </td>

              <td data-label="Name">
                {order.customer_name}
              </td>

              <td data-label="Mobile">
                {order.customer_phone}
              </td>

              <td data-label="Address">
                {order.address || "-"}
              </td>

              <td data-label="Total Orders">
                {order.total_orders}
              </td>

              <td data-label="View Orders">
                <button
                  className={styles.detailsBtn}
                  onClick={() =>
                    navigate(`/admin-user-orders/${order.user_id}`)
                  }
                >
                  View All Orders
                </button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6" style={{ textAlign: "center" }}>
              No users found
            </td>
          </tr>
        )}
      </tbody>
    </table>

    
  </div>
</div>
  );
};

export default AdminOrders;