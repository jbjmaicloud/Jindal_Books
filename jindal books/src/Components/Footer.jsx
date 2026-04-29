import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "../Styles/Footer.module.css";
import { FaShieldAlt, FaTruck, FaTags, FaCheckCircle } from "react-icons/fa";

const Footer = () => {
  const [email,setEmail] = useState("");
const [error,setError] = useState("");
const [showPopup,setShowPopup] = useState(false);
const [submitted,setSubmitted] = useState(false);


/* EMAIL VALIDATION */
const validateEmail = (email)=>{

email = email.replace(/\s/g,"");

/* cannot start with number */
if(/^[0-9]/.test(email)) return false;

/* cannot start with special character */
if(/^[^A-Za-z]/.test(email)) return false;

/* allow only letters numbers @ . */
if(!/^[A-Za-z0-9.@]*$/.test(email)) return false;

/* only one @ allowed */
if((email.match(/@/g) || []).length !== 1) return false;

/* proper email format */
const pattern =
/^[A-Za-z][A-Za-z0-9.]*@[A-Za-z]+\.[A-Za-z]{2,}$/;

return pattern.test(email);

};

/* INPUT CHANGE */
const handleChange = (e)=>{

let value = e.target.value.replace(/\s/g,"");

/* block number or special char at start */
if(/^[^A-Za-z]/.test(value)){
setError("Enter valid email address");
return;
}

/* allow only letters numbers @ . */
if(!/^[A-Za-z0-9.@]*$/.test(value)){
setError("Enter valid email address");
return;
}

/* only one @ allowed */
if((value.match(/@/g) || []).length > 1){
setError("Enter valid email address");
return;
}

/* live format validation */
if(value.length>0 && !validateEmail(value)){
setError("Enter valid email address");
}
else{
setError("");
}

setEmail(value);

};


/* SUBMIT CLICK */
const handleSubmit = ()=>{

if(!email) return;

if(!validateEmail(email)){
setError("Enter valid email address");
return;
}

setShowPopup(true);

};


/* WHATSAPP SEND */
const handleWhatsApp = ()=>{

const text = `Newsletter Subscription Email: ${email}`;

window.open(
`https://wa.me/919928116938?text=${encodeURIComponent(text)}`,
"_blank"
);

/* CLEAR INPUT AFTER SEND */
setEmail("");
setError("");
setSubmitted(true);
setShowPopup(false);

};


/* EMAIL SEND */
const handleEmail = ()=>{

const subject = encodeURIComponent(
"Newsletter Subscription Request"
);

const body = encodeURIComponent(
`User Email: ${email}`
);

const isMobile =
/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

if(isMobile){

window.location.href =
`mailto:jindalbookdepotkota@gmail.com?subject=${subject}&body=${body}`;

}
else{

window.open(
`https://mail.google.com/mail/?view=cm&fs=1&to=jindalbookdepotkota@gmail.com&su=${subject}&body=${body}`,
"_blank"
);

}

setShowPopup(false);
setSubmitted(true);

};

  return (
    <footer className={styles.footer}>
      {/* ===== TOP ICON BAR ===== */}
      <div className={styles.topIcons}>
  <div><FaShieldAlt /> Protected Purchase</div>
  <div><FaTruck /> Swift Shipping</div>
  <div><FaTags /> Transparent Prices</div>
  <div><FaCheckCircle /> Verified Quality</div>
</div>

      {/* ===== NEWSLETTER ===== */}
      <div className={styles.newsletter}>
        <p>We are always here to help you. Get in touch with us</p>
       <div className={styles.newsFormWrapper}>

<div className={styles.newsForm}>

<input
type="email"
placeholder="Enter your email"
value={email}
onChange={handleChange}
/>

<button
onClick={handleSubmit}
disabled={!email || submitted}
>
Submit
</button>

</div>

{error && (
<p className={styles.errorText}>
{error}
</p>
)}

</div>   </div>

      {/* ===== FOOTER LINKS ===== */}
      <div className={styles.footerGrid}>
        {/* COLUMN 1 */}
        {/* COLUMN 1 */}
<div>
  <h4>LOGIN</h4>

  <div className={styles.footerLoginButtons}>
    <button
      className={styles.footerLoginBtn}
      onClick={() => window.location.href = "/user-login"}
    >
      Login
    </button>

    <a
      href="/user-register"
      className={styles.footerRegisterBtn}
    >
      Register New User
    </a>
  </div>

</div>
        

        {/* COLUMN 2 */}
        <div>
          <h4> SERVICES</h4>
          <ul>
            <li>Combo Packs & Exam Bundles</li>
            <li>Affordable Pricing & Offers</li>
            <li>Fast & Reliable Book Delivery</li>
            <li>Sample Papers & Mock Tests</li>
           
          </ul>
        </div>

{/* COLUMN 3 */}
<div>
          <h4>CONTACT US</h4>
          <p>📞 +91 9928116938 </p>
          <p>✉️ jindalbookdepotkota@gmail.com</p>
          <p>📍 Address 1-A-29, Shop no-4 , Talwandi Circle, Kota (Raj)</p>
        </div>


        
          {/* COLUMN 4 */}
        
<div>
  <h4>PRODUCTS</h4>
<ul>

<li>
  <Link to="/category/competitive">
    Competitive exam books
  </Link>
</li>

<li>
  <Link to="/view-all/latest">
    Latest Books
  </Link>
</li>

<li>
  <a
    href="#"
    onClick={(e) => {
      e.preventDefault();
      window.dispatchEvent(new Event("openStationeryMenu"));
    }}
  >
    Notebooks
  </a>
</li>

</ul>
            
        
        </div>
      
        
      </div>

      {/* ===== SOCIAL + PAYMENT ===== */}
      <div className={styles.bottomRow}>
        <div className={styles.social}>
          <span>Follow Us</span>
          <img src="/icons/facebook.png" />
          <img src="/icons/twitter.png" />
          <img src="/icons/linkedin.png" />
          <img src="/icons/instagram.png" />
          <img src="/icons/youtube.png" />
        </div>

        <div className={styles.payments}>
          <span>Payment Methods</span>
          <img src="/icons/visa.png" />
          <img src="/icons/gpay.png" />
          <img src="/icons/paypal.png" />
          <img src="/icons/paytm.png" />
        </div>
      </div>

      {/* ===== COPYRIGHT ===== */}
      <div className={styles.copy}>
        ©  {new Date().getFullYear()} Bookory Pvt. Ltd. All rights reserved.
      </div>
      {showPopup && (

<div className={styles.popupOverlay}>

<div className={styles.popup}>

<h3>Send Email Via</h3>

<button
className={styles.whatsapp}
onClick={handleWhatsApp}
>
WhatsApp
</button>

<button
className={styles.email}
onClick={handleEmail}
>
Email
</button>

<button
className={styles.cancel}
onClick={()=>setShowPopup(false)}
>
Cancel
</button>

</div>

</div>

)}
    </footer>
  );
};

export default Footer;
