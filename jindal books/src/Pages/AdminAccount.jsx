import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/UserAccount.module.css";

const AdminAccount = () => {

  const navigate = useNavigate();
  const adminId = sessionStorage.getItem("adminId");
const [showPopup, setShowPopup] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [isValid, setIsValid] = useState(false);

  /* FETCH ADMIN */
  useEffect(() => {

    if (!adminId) {
      navigate("/admin-login");
      return;
    }

    const loadAdmin = async () => {

      const res = await fetch(
        `https://api.mahayashada.org/api/admin/${adminId}`
      );

      const data = await res.json();

      setAdmin(data);
      setFormData(data);

    };

    loadAdmin();

  }, [adminId, navigate]);

  /* HANDLE INPUT CHANGE */

const handleChange = (e) => {

  const { name, value } = e.target;

  const updated = {
    ...formData,
    [name]: value
  };

  setFormData(updated);

  setIsValid(validateForm(updated));

};

  const validateForm = (data) => {
  return (
    data.mobile?.trim() &&
    data.password?.trim()
  );
};
  /* SAVE PROFILE */

  const handleSave = async () => {

    try {

      const res = await fetch(
        `https://api.mahayashada.org/api/admin/update/${adminId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      if (!res.ok) {
        alert("Update failed");
        return;
      }

      setAdmin(formData);
      setEditMode(false);

     setShowPopup(true);

    } catch (err) {

      alert("Network error");

    }

  };

  if (!admin) return null;

  return (

    <div className={styles.accountWrapper}>

      {/* SIDEBAR */}
      <aside className={styles.sidebar}>

        <div className={styles.profileCard}>
          <div className={styles.avatar}>🖥️</div>

          <div>
            <p className={styles.hello}>Admin</p>
            <p>{admin.email}</p>
          </div>
        </div>

        <ul className={styles.menu}>

          <li>Admin Information</li>

          <li onClick={() => navigate("/add-product")}>
            Add New Product
          </li>

          <li onClick={() => navigate("/orders-admin")}>
            View Users
          </li>

          <li
            className={styles.logout}
            onClick={() => {
              sessionStorage.removeItem("adminId");
              navigate("/admin-login");
            }}
          >
            Logout
          </li>

        </ul>

      </aside>

      {/* CONTENT */}

      <section className={styles.content}>

        <h2>Admin Profile</h2>

        <div className={styles.infoGrid}>

          <div>
            <label>Email</label>
            <input
              name="email"
              value={formData.email || ""}
              disabled
            />
          </div>

          <div>
            <label>Mobile</label>
            <input
              name="mobile"
              value={formData.mobile || ""}
              disabled={!editMode}
              onChange={handleChange}
            />
          </div>

          <div>
            <label>Password</label>
            <input
  type="password"
  name="password"
  placeholder="Enter new password"
  value={editMode ? formData.password || "" : "********"}
  disabled={!editMode}
  onChange={handleChange}
/>
          </div>

          <div>
            <label>Last Login</label>
            <input
              value={admin.last_login}
              disabled
            />
          </div>

        </div>

        {/* BUTTONS */}

        <div className={styles.actionButtons}>

          {!editMode ? (

            <button
              className={styles.editBtn}
              onClick={() => setEditMode(true)}
            >
              Edit
            </button>

          ) : (

            <>
             <button
  className={styles.saveBtn}
  onClick={handleSave}
  disabled={!isValid}
  style={{
    opacity: !isValid ? 0.6 : 1,
    cursor: !isValid ? "not-allowed" : "pointer"
  }}
>
  Save
</button>

              <button
                className={styles.cancelBtn}
                onClick={() => {
                  setFormData(admin);
                  setEditMode(false);
                }}
              >
                Cancel
              </button>
            </>

          )}

        </div>
{showPopup && (
  <div className={styles.popupOverlay}>
   <div
  className={styles.popupBox}
  style={{ position: "relative" }}
>
  <button
  onClick={() => setShowPopup(false)}
  style={{
    position: "absolute",
    top: "10px",
    right: "15px",
    border: "none",
    background: "transparent",
    fontSize: "18px",
    cursor: "pointer"
  }}
>
  ✖
</button>
      <div className={styles.popupIcon}>✅</div>

      <h3>Success!</h3>

      <p>Changes saved successfully</p>

      <button
        className={styles.popupBtn}
        onClick={() => setShowPopup(false)}
      >
        OK
      </button>
    </div>
  </div>
)}
      </section>

    </div>

  );

};

export default AdminAccount;