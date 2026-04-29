import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const AdminResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // adminId passed from forgot password page
  const adminId = location.state?.adminId;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!adminId) {
      setMessage("Invalid reset request");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      const res = await fetch(
        "https://api.mahayashada.org/api/admin/reset-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adminId,
            newPassword
          })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Reset failed");
      } else {
        setMessage("Password reset successful ✅");
        setTimeout(() => {
          navigate("/admin-login");
        }, 1500);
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

        <div className="auth-icon">🔁</div>
        <div className="auth-title">Reset Admin Password</div>

        {/* Inline Message */}
        {message && (
          <div
            className={`auth-inline-message ${
              message.includes("successful") ? "success" : "error"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            className="auth-input"
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button className="auth-btn" type="submit">
            RESET PASSWORD
          </button>
        </form>

      </div>
    </div>
  );
};

export default AdminResetPassword;