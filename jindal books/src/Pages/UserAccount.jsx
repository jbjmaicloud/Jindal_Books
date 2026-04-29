import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/UserAccount.module.css";


const UserAccount = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
const [showNotification, setShowNotification] = useState(false);
const [notificationId, setNotificationId] = useState(null);
  const [user, setUser] = useState(null);
  const [form, setForm] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isValid, setIsValid] = useState(false);
const [showPopup, setShowPopup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
const [oldPasswordRef, setOldPasswordRef] = useState("");
  // 🔒 Redirect if not logged in
  useEffect(() => {
    if (!userId) {
      navigate("/user-login");
    }
  }, [userId, navigate]);

  // 🔹 Fetch user data
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await fetch(
          `https://api.mahayashada.org/api/users/${userId}`
        );
        const data = await res.json();
        setUser(data);
setOldPasswordRef(data.password || "");
setForm({
  ...data,
  password: "********"
});
setIsValid(true);
      } catch (err) {
        console.log("User load error", err);
      }
    };

    if (userId) loadUser();
  }, [userId]);

  useEffect(() => {

  const checkNotification = async () => {

    try {

     const res = await fetch(
`https://api.mahayashada.org/api/requestbook/user/${userId}`
);

      const data = await res.json();

      if (data.length > 0) {

        setShowNotification(true);
        setNotificationId(data[0].id);

        setTimeout(() => {

          setShowNotification(false);

        }, 5000);

      }

    } catch (err) {

      console.log(err);

    }

  };

  if (userId) checkNotification();

}, [userId]);

const closeNotification = async () => {

  setShowNotification(false);

await fetch(
`https://api.mahayashada.org/api/requestbook/user/mark-seen/${notificationId}`,
{
method: "PUT"
}
);

};

  const handleLogout = () => {
    localStorage.removeItem("userId");
    window.dispatchEvent(new Event("userLogin"));
    navigate("/user-login");
  };

const validateForm = (data) => {

  const newErrors = {};

  if (!/^[A-Za-z\s]+$/.test(data.name)) {
    newErrors.name = "Name cannot contain digits or special characters";
  }

  if (!/^[A-Za-z][A-Za-z0-9]*@[A-Za-z]+\.[A-Za-z]{2,}$/.test(data.email)) {

  newErrors.email = "Enter valid email like example@gmail.com";

}

  if (!/^\d{10}$/.test(data.mobile)) {
    newErrors.mobile = "Mobile must be exactly 10 digits";
  }

  if (data.address.length > 150) {
    newErrors.address = "Address cannot exceed 150 characters";
  }

 if (
  data.password !== "********" &&
  data.password === oldPasswordRef
) {
    newErrors.password = "New password cannot be same as previous password";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;

};

  const handleSave = async () => {
    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/users/${userId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      if (res.ok) {

  setUser(form);

  setErrors({});   // ✅ CLEAR ERRORS HERE

  setIsEditing(false);

setShowPopup(true);

}
    } catch (err) {
      console.log("Update error", err);
    }
  };

  if (!user || !form) return null;

  return (
    <div className={styles.accountWrapper}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.profileCard}>
          <div className={styles.avatar}>👤</div>
          <div>
            <p className={styles.hello}>Hello,</p>
            <h3>{user.name}</h3>
          </div>
        </div>

        <ul className={styles.menu}>
          <li>Profile Information</li>

          <li onClick={() => navigate("/orders")}>
            My Orders
          </li>

          <li onClick={() => navigate("/wishlist")}>
            My Wishlist
          </li>

          <li onClick={() => navigate("/cart")}>
            My Cart
          </li>

          {/* ✅ NEW: RESET PASSWORD */}
          <li
            onClick={() =>
              navigate("/user-reset-password", {
                state: { userId }
              })
            }
          >
            Reset Password
          </li>

          <li
            className={styles.logout}
            onClick={handleLogout}
          >
            Logout
          </li>
        </ul>
      </aside>

      {/* CONTENT */}
      <section className={styles.content}>
        <h2>Personal Information</h2>

        <div className={styles.infoGrid}>
          <div>
            <label>Full Name</label>
           <input
           
  value={form.name}
  disabled={!isEditing}
 onChange={(e) => {

  if (!/^[A-Za-z\s]*$/.test(e.target.value)) {

    setErrors(prev => ({
      ...prev,
      name: "Only letters allowed"
    }));

    return;
  }

  const updated = {
    ...form,
    name: e.target.value
  };

  setForm(updated);

  setIsValid(validateForm(updated));
}}
/>
{errors.name && (
  <p className={styles.error}>
    {errors.name}
  </p>
)}
          </div>

          <div>
            <label>Email</label>
           <input
  value={form.email}
  disabled={!isEditing}
onChange={(e) => {

  const value = e.target.value;

  if (/^[0-9]/.test(value)) {

    setErrors(prev => ({
      ...prev,
      email: "Email cannot start with number"
    }));

    return;
  }

  if ((value.match(/@/g) || []).length > 1) {

    setErrors(prev => ({
      ...prev,
      email: "Only one @ allowed"
    }));

    return;
  }

  if ((value.match(/\./g) || []).length > 1) {

    setErrors(prev => ({
      ...prev,
      email: "Only one dot (.) allowed"
    }));

    return;
  }

  if (!/^[A-Za-z0-9@.]*$/.test(value)) {

    setErrors(prev => ({
      ...prev,
      email: "Invalid character used"
    }));

    return;
  }

  const updated = {
    ...form,
    email: value
  };

  setForm(updated);

  setIsValid(validateForm(updated));

}}
/>
{errors.email && (
  <p className={styles.error}>
    {errors.email}
  </p>
)}
          </div>

          <div>
            <label>Mobile Number</label>
           <input
  value={form.mobile}
  disabled={!isEditing}
  onChange={(e) => {

  if (!/^\d*$/.test(e.target.value)) {

    setErrors(prev => ({
      ...prev,
      mobile: "Only digits allowed"
    }));

    return;
  }

  const updated = {
    ...form,
    mobile: e.target.value.slice(0, 10)
  };

  setForm(updated);

  setIsValid(validateForm(updated));
}}
/>
{errors.mobile && (
  <p className={styles.error}>
    {errors.mobile}
  </p>
)}
          </div>

          <div>
 <div style={{ position: "relative" }}>

  <label>Password</label>

  <input
    type={showPassword ? "text" : "password"}
    placeholder="Enter new password"
    value={form.password || ""}
    disabled={!isEditing}
   onChange={(e) => {

  if (e.target.value === oldPasswordRef) {

    setErrors(prev => ({
      ...prev,
      password: "New password cannot match previous password"
    }));

    return;
  }

  const updated = {
    ...form,
    password: e.target.value
  };

  setForm(updated);

  setIsValid(validateForm(updated));
}}
  />
{errors.password && (
  <p className={styles.error}>
    {errors.password}
  </p>
)}
  {isEditing && form.password && (

    <span
      onClick={() =>
        setShowPassword(!showPassword)
      }
      style={{
        position: "absolute",
        right: "12px",
        top: "38px",
        cursor: "pointer",
        fontSize: "14px",
        color: "#555"
      }}
    >
      {showPassword ? "🙈" : "👁"}
    </span>

  )}

</div>
</div>

          <div>
            <label>Address</label>
            <textarea
  value={form.address}
  disabled={!isEditing}
 onChange={(e) => {

  if (e.target.value.length > 150) {

    setErrors(prev => ({
      ...prev,
      address: "Max 150 characters allowed"
    }));

    return;
  }

  const updated = {
    ...form,
    address: e.target.value
  };

  setForm(updated);

  setIsValid(validateForm(updated));
}}
/>
{errors.address && (
  <p className={styles.error}>
    {errors.address}
  </p>
)}
          </div>

          
        </div>

        {/* ACTION BUTTONS */}
        <div className={styles.actionButtons}>
          {!isEditing ? (
            <button
              className={styles.editBtn}
             onClick={() => {

  setErrors({});   // ✅ CLEAR ERRORS HERE

  setIsEditing(true);

}}
            >
              Edit Profile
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
                setForm({
  ...user,
  password: "********"
});

setShowPassword(false);

setErrors({});   // ✅ CLEAR ERRORS HERE

setIsEditing(false);
                }}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </section>

      {showPopup && (

  <div className={styles.popupOverlay}>

    <div className={styles.popupBox}>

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

      <div className={styles.popupIcon}>
        ✅
      </div>

      <h3>Success!</h3>

      <p>
        Profile updated successfully
      </p>

      <button
        className={styles.popupBtn}
        onClick={() => setShowPopup(false)}
      >
        Close
      </button>

    </div>

  </div>

)}

      {showNotification && (

  <div className={styles.notificationOverlay}>

    <div className={styles.notificationPopup}>

      <div className={styles.notificationIcon}>
        📚
      </div>

      <h3>
        Book Available!
      </h3>

      <p>
        Your requested book is now available.
        Check on latest books.
      </p>

      <button
        onClick={closeNotification}
        className={styles.notificationBtn}
      >
        Close
      </button>

    </div>

  </div>

)}
    </div>
    
  );
};

export default UserAccount;
