import { useState } from "react";
import { Link } from "react-router-dom";
import "../Styles/Auth.css";


const UserRegister = () => {
  const [form, setForm] = useState({
  name: "",
  mobile: "",
  email: "",
  address: "",
  password: "",
  confirmPassword: ""
});

const [errors, setErrors] = useState({
  name: "",
  mobile: "",
  email: "",
  address: "",
  password: "",
  confirmPassword: ""
});

const [message, setMessage] = useState("");
const [messageType, setMessageType] = useState("error");
  const [showWelcomePopup,setShowWelcomePopup] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();

  setMessage("");

if(

!form.name.trim() ||

!form.mobile.trim() ||

!form.email.trim() ||

!form.address.trim() ||

!form.password.trim() ||

!form.confirmPassword.trim() ||

errors.name ||

errors.mobile ||

errors.email ||

errors.password ||

errors.confirmPassword

)
{
setMessageType("error");
setMessage("All fields are compulsory");

    return;
  }

  try {
    const { confirmPassword, ...payload } = form;

    const res = await fetch(
      "https://api.mahayashada.org/api/users/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await res.json();

    if (res.ok) {
      setShowWelcomePopup(true);

      setTimeout(() => {
        window.location.href = "/user-login";
      }, 2000);

    } else {
      setMessageType("error");
      setMessage(data.message || "Registration failed");
    }

  } catch {
    setMessageType("error");
    setMessage("Server error. Try again.");
  }
};
 

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-left"></div>

        <div className="auth-right">
          <div className="auth-icon">👤</div>
          <div className="auth-title"> Registration</div>

          {message && (
            <div className={`auth-inline-message ${messageType}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
  className="auth-input"
  placeholder="Full Name"
  value={form.name}
  onChange={(e) => {

    const value = e.target.value;

    // allow only letters + spaces
    if (!/^[A-Za-z\s]*$/.test(value)) {

      setErrors(prev => ({
        ...prev,
        name: "Enter valid name"
      }));

    } else {

      setErrors(prev => ({
        ...prev,
        name: ""
      }));

      setForm({
        ...form,
        name: value
      });

    }

  }}
  required
/>

{errors.name && (
  <div className="auth-field-error">
    {errors.name}
  </div>
)}

          <input
  className="auth-input"
  type="tel"
  placeholder="Mobile Number"
  value={form.mobile}
  inputMode="numeric"
  onChange={(e) => {


   const digitsOnly = e.target.value.replace(/\D/g, "");

/* cannot start with 0 */

if (digitsOnly.startsWith("0")) {

setErrors(prev => ({
...prev,
mobile: "Enter valid mobile number"
}));

}

/* block repeated digits like 1111111111 */

else if (/^(\d)\1{9}$/.test(digitsOnly)) {

setErrors(prev => ({
...prev,
mobile: "Invalid mobile number"
}));

}

/* show error only if length < 10 */

else if (digitsOnly.length > 0 && digitsOnly.length < 10) {

setErrors(prev => ({
...prev,
mobile: "Enter valid mobile number"
}));

}

/* prevent entering more than 10 digits */

else if (digitsOnly.length > 10) {

setErrors(prev => ({
...prev,
mobile: "Mobile number cannot exceed 10 digits"
}));

}

/* correct number */

else {

setErrors(prev => ({
...prev,
mobile: ""
}));

}

setForm({
...form,
mobile: digitsOnly.slice(0, 10)
});

  }}
  required
/>

{errors.mobile && (
  <div className="auth-field-error">
    {errors.mobile}
  </div>
)}


           <input
  className="auth-input"
  placeholder="Email"
  value={form.email}
  onChange={(e) => {

    const value = e.target.value;

    const cleanValue = value.replace(/\s/g,"");

    if(!/^[A-Za-z0-9@.]*$/.test(cleanValue)){
      setErrors(prev=>({
        ...prev,
        email:"Only letters, numbers, '@' and '.' allowed"
      }));
      return;
    }

    if(/^[0-9]/.test(cleanValue)){
      setErrors(prev=>({
        ...prev,
        email:"Enter valid email address"
      }));
      return;
    }

    if((cleanValue.match(/@/g)||[]).length>1){
      setErrors(prev=>({
        ...prev,
        email:"Only one '@' allowed"
      }));
      return;
    }

    const emailPattern =
    /^[A-Za-z][A-Za-z0-9]*@[A-Za-z]+\.[A-Za-z]{2,}$/;

    if(cleanValue.length === 0){
      setErrors(prev=>({
        ...prev,
        email:""
      }));

      setForm({
        ...form,
        email:""
      });

      return;
    }

    if(!emailPattern.test(cleanValue)){
      setErrors(prev=>({
        ...prev,
        email:"Enter valid email address"
      }));

      setForm({
        ...form,
        email:cleanValue
      });

      return;
    }

    setErrors(prev=>({
      ...prev,
      email:""
    }));

    setForm({
      ...form,
      email:cleanValue
    });

  }}
  required
/>

{errors.email && (
  <div className="auth-field-error">
    {errors.email}
  </div>
)}
           <textarea
  className="auth-textarea"
  placeholder="Address"
  onChange={(e)=>{

   const value = e.target.value;

/* allow letters numbers comma dot space */

if(value.trim().length === 0){

setErrors(prev=>({
...prev,
address:"Address is required"
}));

}

else if(!/^[A-Za-z0-9\s,.]+$/.test(value)){

setErrors(prev=>({
...prev,
address:"Enter valid address"
}));

}

else{

setErrors(prev=>({
...prev,
address:""
}));

setForm({
...form,
address:value
});

}

  }}
  required
/>

{errors.address && (
  <div className="auth-field-error">
    {errors.address}
  </div>
)}


<input
  className="auth-input"
  type="password"
  placeholder="Password (8 characters)"
  value={form.password}
  onChange={(e) => {

    const value = e.target.value;

    if (value.length > 8) return;

    setForm({ ...form, password: value });

    if (value.length !== 8) {
      setErrors(prev => ({
        ...prev,
        password: "Password must be exactly 8 characters"
      }));
    } else {
      setErrors(prev => ({ ...prev, password: "" }));
    }

  }}
  required
/>

{errors.password && (
  <div className="auth-field-error">
    {errors.password}
  </div>
)}
           <input
  className="auth-input"
  type="password"
  placeholder="Confirm Password"
  value={form.confirmPassword}
  onChange={(e) => {

    const value = e.target.value;

    setForm({ ...form, confirmPassword: value });

    if (form.password !== value) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: "Passwords do not match"
      }));
    } else {
      setErrors(prev => ({
        ...prev,
        confirmPassword: ""
      }));
    }

  }}
  required
/>

{errors.confirmPassword && (
  <div className="auth-field-error">
    {errors.confirmPassword}
  </div>
)}


            <button className="auth-btn">REGISTER</button>
          </form>

          <div className="auth-footer">
            Already registered? <Link to="/user-login">Login</Link>
          </div>
        </div>
      </div>
      {showWelcomePopup && (

<div className="globalPopupOverlay">

<div className="globalPopup">

<div className="popupIcon">✓</div>

<div className="popupTitle">
Welcome User
</div>

<div className="popupText">
Registration successful
</div>

</div>

</div>

)}
    </div>
  );
};

export default UserRegister;
