import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminBookRequests.module.css";

const AdminBookRequests = () => {
  const [requests, setRequests] = useState([]);
const navigate = useNavigate();
  useEffect(() => {
    fetch("https://api.mahayashada.org/api/requestbook/admin/all")
      .then(res => res.json())
      .then(data => setRequests(data));
  }, []);

  const sendRequest = async (requestId) => {
  try {
    await fetch("https://api.mahayashada.org/api/requestbook/admin/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId }),
    });

    // Refresh list
    fetch("https://api.mahayashada.org/api/requestbook/admin/all")
      .then(res => res.json())
      .then(data => setRequests(data));

  } catch (err) {
    console.log(err);
  }
};

  return (
    <div className={styles.wrapper}>
      
 <div className={styles.titleRow}>
     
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
      <h2 className={styles.title}>Book Requests</h2>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>User Id</th>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Book Title</th>
              <th>Publisher</th>
              <th>Author</th>
              <th>Class</th>
              <th>send</th>
            </tr>
          </thead>

         <tbody>
  {requests.map((req, index) => (
  <tr
    key={req.id}
    className={index < 2 ? styles.newRow : ""}
  >
      <td data-label="User ID">{req.user_id}</td>
      <td data-label="Name">{req.name}</td>
      <td data-label="Email">{req.email}</td>
      <td data-label="Mobile">{req.mobile}</td>
      <td data-label="Book Title">{req.book_title}</td>
      <td data-label="Publisher">{req.publisher}</td>
      <td data-label="Author">{req.author}</td>
      <td data-label="Class">{req.class_name}</td>
      <td>
  {!req.is_sent ? (
    <button
      className={styles.sendBtn}
      onClick={() => sendRequest(req.id)}
    >
      Send
    </button>
  ) : (
    <span style={{ color: "green", fontWeight: 600 }}>
      Sent ✅
    </span>
  )}
</td>
    </tr>
  ))}
</tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBookRequests;