import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const AdminForgotPassword = () => {
  const navigate = useNavigate();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch(
        "https://api.mahayashada.org/api/admin/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emailOrPhone })
        }
      );

      const data = await res.json();

      if (!res.ok) {
  setMessage(data.message || "Account not found");
} else {

  const isPhone = /^\d+$/.test(emailOrPhone);

  setMessage(
    isPhone
      ? "OTP sent to your WhatsApp number"
      : "OTP sent to your email"
  );

  setTimeout(() => {
    navigate("/admin-reset-password", {
      state: { adminId: data.adminId }
    });
  }, 1200);

}
    } catch (error) {
      setMessage("Server error. Try again.");
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal">

        {/* Close Button */}
        <button
          className="auth-close"
          onClick={() => navigate("/admin-login")}
        >
          ✕
        </button>

        <div className="auth-icon">🔐</div>
        <div className="auth-title"> Forgot Password</div>

        {/* Inline Message */}
        {message && (
  <div
    className={`auth-inline-message ${
      message.includes("OTP sent") ? "success" : "error"
    }`}
  >
    {message}
  </div>
)}

        <form onSubmit={handleSubmit}>
          <input
            className="auth-input"
            type="text"
            placeholder="Enter Email or Phone"
            value={emailOrPhone}
            onChange={(e) => setEmailOrPhone(e.target.value)}
            required
          />

          <button className="auth-btn" type="submit">
            Send OTP
          </button>
        </form>

      </div>
    </div>
  );
};

export default AdminForgotPassword;