import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const ResetPassword = () => {

  const navigate = useNavigate();

  const location = useLocation();

  /*
  ================= GET IDS
  =================
  */

  const userId =
    location.state?.userId ||
    localStorage.getItem("resetUserId");

  const adminId =
    location.state?.adminId;

  /*
  ================= STATES
  =================
  */

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("error");

  /*
  ================= RESET PASSWORD HANDLER
  =================
  */

  const handleReset = async (e) => {

    e.preventDefault();

    setMessage("");

    /*
    ================= VALIDATION
    =================
    */

    if (!userId && !adminId) {

      setMessageType("error");

      setMessage("Invalid reset request");

      return;

    }

    if (newPassword !== confirmPassword) {

      setMessageType("error");

      setMessage("Passwords do not match");

      return;

    }

    try {

      /*
      ================= USER RESET PASSWORD
      =================
      */

      if (userId) {

        const res = await fetch(
          "https://api.mahayashada.org/api/users/reset-password",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              userId,
              newPassword
            })
          }
        );

        const data = await res.json();

        if (!res.ok) {

          setMessageType("error");

          setMessage(
            data.message || "Reset failed"
          );

          return;

        }

        setMessageType("success");

        setMessage(
          "Password reset successful ✅"
        );

        setTimeout(() => {

          navigate("/user-login");

        }, 1500);

        return;

      }

      /*
      ================= ADMIN RESET PASSWORD
      =================
      */

      if (adminId) {

        const res = await fetch(
          "https://api.mahayashada.org/api/admin/reset-password",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              adminId,
              newPassword
            })
          }
        );

        const data = await res.json();

        if (!res.ok) {

          setMessageType("error");

          setMessage(
            data.message || "Reset failed"
          );

          return;

        }

        setMessageType("success");

        setMessage(
          "Password reset successful ✅"
        );

        setTimeout(() => {

          navigate("/user-login");

        }, 1500);

      }

    }

    catch {

      setMessageType("error");

      setMessage(
        "Server error. Try again."
      );

    }

  };

  /*
  ================= KEEP OLD PASSWORD LOGIN
  =================
  */

const handleKeepOldPassword = () => {

  if (userId) {

    localStorage.setItem("userId", userId);

    window.dispatchEvent(
      new Event("userLogin")
    );

    navigate("/useraccount");

    return;

  }

  if (adminId) {

    localStorage.setItem("adminId", adminId);

    window.dispatchEvent(
      new Event("adminLogin")
    );

    navigate("/adminaccount");

  }

};

  /*
  ================= UI
  =================
  */

  return (

    <div className="auth-modal-overlay">

      <div className="auth-modal">

        {/* CLOSE BUTTON */}

        <button
  className="auth-close"
  onClick={() => {

    if (userId) {
      navigate("/useraccount");
      return;
    }

    if (adminId) {
      navigate("/adminaccount");
      return;
    }

    navigate("/user-login");

  }}
>
  ✕
</button>

        <div className="auth-icon">
          🔁
        </div>

        <div className="auth-title">
          Reset Password
        </div>

        {message && (

          <div
            className={`auth-inline-message ${
              messageType === "success"
                ? "success"
                : "error"
            }`}
          >
            {message}
          </div>

        )}

        <form onSubmit={handleReset}>

          <input
            className="auth-input"
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(
                e.target.value
              )
            }
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(
                e.target.value
              )
            }
            required
          />

          <button
            className="auth-btn"
            type="submit"
          >
            RESET PASSWORD
          </button>

          <button
            type="button"
            className="auth-btn"
            style={{
              background: "#6c757d",
              marginTop: "10px"
            }}
            onClick={
              handleKeepOldPassword
            }
          >
            KEEP OLD PASSWORD
          </button>

        </form>

      </div>

    </div>

  );

};

export default ResetPassword;