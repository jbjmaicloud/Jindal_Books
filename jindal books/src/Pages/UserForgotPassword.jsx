import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const ForgotPassword = () => {

  const navigate = useNavigate();

  const [emailOrPhone, setEmailOrPhone] = useState("");

  const [message, setMessage] = useState("");

  /*
  ================= INPUT CONTROL
  =================
  */

  const handleChange = (value) => {

    if (/^\d*$/.test(value)) {

      if (value.startsWith("0")) {

        setMessage("Mobile number cannot start with 0");

        return;
      }

      setEmailOrPhone(value.slice(0, 10));

      return;
    }

    setEmailOrPhone(value);

  };

  /*
  ================= SEND OTP HANDLER
  =================
  */

 const handleSubmit = async (e) => {

  e.preventDefault();

  setMessage("");

  if (/^\d+$/.test(emailOrPhone)) {

    if (emailOrPhone.length !== 10) {

      setMessage("Mobile number must be exactly 10 digits");

      return;

    }

  }

  try {

    /*
    ================= TRY USER OTP FIRST
    =================
    */

    let res = await fetch(
      "https://api.mahayashada.org/api/users/send-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailOrPhone: emailOrPhone.trim()
        })
      }
    );

    let data = await res.json();

    if (res.ok) {

      const isPhone = /^\d+$/.test(emailOrPhone);

      setMessage(
        isPhone
          ? "OTP sent to your WhatsApp number"
          : "OTP sent to your email"
      );

      setTimeout(() => {

        navigate("/verify-otp", {
          state: { userId: data.userId }
        });

      }, 1200);

      return;

    }

    /*
    ================= TRY ADMIN ACCOUNT
    =================
    */

    res = await fetch(
      "https://api.mahayashada.org/api/admin/forgot-password",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailOrPhone: emailOrPhone.trim()
        })
      }
    );

    data = await res.json();

    if (res.ok) {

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

      return;

    }

    /*
    ================= DATA NOT MATCH
    =================
    */

    setMessage("Data does not match");

  }

  catch {

    setMessage("Server error. Try again.");

  }

};

  return (

    <div className="auth-modal-overlay">

      <div className="auth-modal">

        {/* CLOSE BUTTON */}

        <button
          className="auth-close"
          onClick={() => navigate("/user-login")}
        >
          ✕
        </button>

        <div className="auth-icon">🔐</div>

        <div className="auth-title">
          Forgot Password
        </div>

        {/* MESSAGE */}

        {message && (

          <div
            className={`auth-inline-message ${
              message.includes("OTP sent")
                ? "success"
                : "error"
            }`}
          >
            {message}
          </div>

        )}

        {/* FORM */}

        <form onSubmit={handleSubmit}>

          <input
            className="auth-input"
            placeholder="Enter Email or Phone"
            value={emailOrPhone}
            onChange={(e) =>
              handleChange(e.target.value)
            }
            required
          />

          <button
            className="auth-btn"
            type="submit"
          >
            Send OTP
          </button>

        </form>

      </div>

    </div>

  );

};

export default ForgotPassword;