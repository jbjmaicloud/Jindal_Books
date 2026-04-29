import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    identifier: "",
    password: ""
  });

  const [showWelcomePopup,setShowWelcomePopup] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("https://api.mahayashada.org/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: form.identifier.trim(),
          password: form.password
        })
      });

      const data = await res.json();

      if (!res.ok) {
  alert(data.message || "Invalid credentials");
}
else {
        localStorage.removeItem("userId");
        localStorage.setItem("adminId", data.adminId);
        window.dispatchEvent(new Event("adminLogin"));

       setShowWelcomePopup(true);

setTimeout(()=>{
navigate("/");
},2000);
      }
    } catch (error) {
     alert("Server error. Try again.");
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal">

        <button
          className="auth-close"
          onClick={() => navigate("/")}
        >
          ×
        </button>

        <div className="auth-icon">🖥️</div>
        <div className="auth-title">Login</div>
        <p className="auth-subtitle">Authorized access only</p>


        <form onSubmit={handleSubmit}>
          <input
            className="auth-input"
            type="text"
            placeholder="Email or Mobile Number"
            value={form.identifier}
            onChange={(e) =>
              setForm({ ...form, identifier: e.target.value })
            }
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <div
            className="auth-forgot"
            onClick={() => navigate("/admin-forgot-password")}
          >
            Forgot Password?
          </div>

          <button className="auth-btn" type="submit">
            LOGIN
          </button>
        </form>

      </div>
      {showWelcomePopup && (

<div className="globalPopupOverlay">

<div className="globalPopup">

<div className="popupIcon">✔</div>

<div className="popupTitle">
Welcome Admin
</div>

<div className="popupText">
Login successful
</div>

</div>

</div>

)}
    </div>
  );
};

export default AdminLogin;