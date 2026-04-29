import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../Styles/Auth.css";

const UserLogin = () => {

  const [form, setForm] = useState({
    identifier: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const location = useLocation();
  const navigate = useNavigate();

  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [popupRole, setPopupRole] = useState("");

  const redirectMessage = location.state?.message;

  /*
  ================= VALIDATE EMAIL OR MOBILE
  =================
  */

 const validateIdentifier = (value) => {

  /*
  MOBILE VALIDATION
  */

  if (/^\d+$/.test(value)) {

/* remove spaces automatically */
value = value.replace(/\s/g,"");

/* must start between 6–9 */

if (!/^[6-9]/.test(value)) {

setMessageType("error");
setMessage("Mobile number must start between 6 and 9");

return false;

}

/* must be exactly 10 digits */

if (!/^[6-9]\d{9}$/.test(value)) {

setMessageType("error");
setMessage("Enter valid 10-digit mobile number");

return false;

}

/* block repeated digits like 9999999999 */

if (/^(\d)\1{9}$/.test(value)) {

setMessageType("error");
setMessage("Invalid mobile number");

return false;

}

/* block sequential digits like 1234567890 */

if (/1234567890|0123456789/.test(value)) {

setMessageType("error");
setMessage("Invalid mobile number");

return false;

}

return true;
}

  /*
  EMAIL VALIDATION
  */

  if (value.length > 40) {

    setMessageType("error");
    setMessage("Email cannot exceed 40 characters");

    return false;
  }

const emailPattern =
/^[a-zA-Z0-9._%+-]{1,40}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/* remove spaces automatically */
value = value.replace(/\s/g,"");

/* multiple @ check */
if((value.match(/@/g)||[]).length > 1){

setMessageType("error");
setMessage("Email cannot contain multiple @ symbols");

return false;

}

/* format validation */
if (!emailPattern.test(value)) {

setMessageType("error");
setMessage("Enter valid email (example: name123@gmail.com)");

return false;

}

  return true;

};

  /*
  ================= INPUT CONTROL
  =================
  */
const handleIdentifierChange = (e) => {

  let value = e.target.value;

/* clear previous error immediately */
setMessage("");

  /*
  ================= MOBILE MODE
  =================
  */

 if (/^\d*$/.test(value)) {

/* remove spaces */
value = value.replace(/\s/g,"");

/* block numbers starting below 6 */

if (value.length === 1 && !/[6-9]/.test(value)) {

setMessageType("error");
setMessage("Mobile number must start between 6 and 9");

return;

}

/* limit to 10 digits */

if (value.length > 10) {

setMessageType("error");
setMessage("Mobile number cannot exceed 10 digits");

return;

}

/* block repeated digits */

if (/^(\d)\1+$/.test(value)) {

setMessageType("error");
setMessage("Invalid mobile number");

}

/* block sequential digits */

else if (/1234567890|0123456789/.test(value)) {

setMessageType("error");
setMessage("Invalid mobile number");

}

else {

setMessage("");

}

setForm({
...form,
identifier: value
});

return;
}

  /*
  ================= EMAIL MODE
  =================
  */

  if (value.length > 40) {

    setMessageType("error");
    setMessage("Email cannot exceed 40 characters");

    return;
  }

  setForm({
    ...form,
    identifier: value
  });

  // basic structure check
  const emailPattern =
/^[a-zA-Z0-9._%+-]{1,40}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/* remove spaces */
value = value.replace(/\s/g,"");

/* multiple @ check */
if((value.match(/@/g)||[]).length > 1){

setMessageType("error");
setMessage("Email cannot contain multiple @ symbols");

}

/* format check */
else if(value.length > 3 && !emailPattern.test(value)){

setMessageType("error");
setMessage("Enter valid email (example: name123@gmail.com)");

}

else{

setMessage("");

}

};
  /*
  ================= LOGIN HANDLER
  =================
  */

  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage("");

    if (!validateIdentifier(form.identifier)) {

      setMessageType("error");

      setMessage(
        "Enter valid email or 10-digit mobile number"
      );

      return;

    }

    try {

      /*
      ================= TRY USER LOGIN FIRST
      =================
      */

      let res = await fetch(
        "https://api.mahayashada.org/api/users/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: form.identifier.trim(),
            password: form.password
          })
        }
      );

      let data = await res.json();

      if (res.ok) {

        localStorage.removeItem("adminId");

        localStorage.setItem("userId", data.userId);

        window.dispatchEvent(new Event("userLogin"));

        setPopupRole("user");

        setShowWelcomePopup(true);
setTimeout(() => {

  const redirectPath =
    localStorage.getItem("redirectAfterLogin");

  if (redirectPath) {

    localStorage.removeItem("redirectAfterLogin");

    navigate(redirectPath);

  } else {

    navigate("/");

  }

}, 2000);

        return;

      }

      /*
      ================= TRY ADMIN LOGIN
      =================
      */

      res = await fetch(
        "https://api.mahayashada.org/api/admin/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: form.identifier.trim(),
            password: form.password
          })
        }
      );

      data = await res.json();

      if (res.ok) {

  localStorage.removeItem("userId");

  sessionStorage.setItem("adminId", data.adminId);

  window.dispatchEvent(new Event("adminLogin"));

  setPopupRole("admin");

  setShowWelcomePopup(true);
       setTimeout(() => {

  const redirectPath =
    localStorage.getItem("redirectAfterLogin");

  if (redirectPath) {

    localStorage.removeItem("redirectAfterLogin");

    navigate(redirectPath);

  } else {

    navigate("/");

  }

}, 2000);

        return;

      }

      /*
      ================= INVALID LOGIN
      =================
      */

      setMessageType("error");

      setMessage("Invalid username or password. Please try again.");

    }

    catch {

      setMessageType("error");

      setMessage("Server error. Try again.");

    }

  };

  return (

    <div className="auth-modal-overlay">

      <div className="auth-modal">

        <button
          className="auth-close"
          onClick={() => navigate(-1)}
        >
          ×
        </button>

        <div className="auth-icon">👤</div>

        <div className="auth-title">
          Login
        </div>

        <p className="auth-subtitle">
          Welcome back
        </p>

        {(message || redirectMessage) && (

          <div
            className={`auth-inline-message ${messageType}`}
          >
            {message || redirectMessage}
          </div>

        )}

        <form onSubmit={handleSubmit}>

        <input
  className="auth-input"
  placeholder="Email or Mobile Number"
  maxLength={40}
            value={form.identifier}
            onChange={handleIdentifierChange}
            required
          />

         <input
  className="auth-input"
  type="password"
  placeholder="Password"
  value={form.password}
  onChange={(e) => {

    const value = e.target.value;

    /* stop input after 8 characters */
    if (value.length > 8) return;

    setForm({
      ...form,
      password: value
    });

  }}
  required
/>
          <div className="auth-forgot">

            <Link to="/user-forgot-password">
              Forgot Password?
            </Link>

          </div>

          <button className="auth-btn">

            LOGIN

          </button>

        </form>

        <div className="auth-footer">

          New user?

          <Link to="/user-register">

            Register

          </Link>

        </div>

      </div>

      {showWelcomePopup && (

        <div className="globalPopupOverlay">

          <div className="globalPopup">

            <div className="popupIcon">

              {popupRole === "admin" ? "✔" : "✓"}

            </div>

            <div className="popupTitle">

              {popupRole === "admin"
                ? "Welcome Admin"
                : "Welcome User"}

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

export default UserLogin;