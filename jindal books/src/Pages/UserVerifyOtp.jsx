import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../Styles/Auth.css";

const VerifyOtp = () => {

  const navigate = useNavigate();

  const location = useLocation();

  /*
  ================= GET IDS
  =================
  */

  const userId = location.state?.userId;

  const adminId = location.state?.adminId;

  const [otp, setOtp] = useState("");

  const [message, setMessage] = useState("");

  /*
  ================= VERIFY OTP HANDLER
  =================
  */

  const handleVerify = async (e) => {

    e.preventDefault();

    setMessage("");

    try {

      /*
      ================= TRY USER OTP FIRST
      =================
      */

      if (userId) {

        let res = await fetch(
          "https://api.mahayashada.org/api/users/verify-otp",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              userId,
              otp
            })
          }
        );

        let data = await res.json();

        if (res.ok) {

          navigate(
            "/user-reset-password",
            { state: { userId } }
          );

          return;
        }

      }

      /*
      ================= TRY ADMIN OTP
      =================
      */

      if (adminId) {

        let res = await fetch(
          "https://api.mahayashada.org/api/admin/verify-otp",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              adminId,
              otp
            })
          }
        );

        let data = await res.json();

        if (res.ok) {

          navigate("/verify-otp", {
  state: { adminId: data.adminId }
});

          return;
        }

        setMessage(data.message || "Invalid OTP");

        return;
      }

      /*
      ================= INVALID REQUEST
      =================
      */

      setMessage("Invalid verification request");

    }

    catch {

      setMessage("Server error. Try again.");

    }

  };

  /*
  ================= UI
  =================
  */

  return (

    <div className="auth-modal-overlay">

      <div className="auth-modal">

        <div className="auth-title">

          Enter OTP

        </div>

        {message && (

          <div className="auth-inline-message error">

            {message}

          </div>

        )}

        <form onSubmit={handleVerify}>

          <input
            className="auth-input"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value)
            }
            required
          />

          <button className="auth-btn">

            VERIFY OTP

          </button>

        </form>

      </div>

    </div>

  );

};

export default VerifyOtp;