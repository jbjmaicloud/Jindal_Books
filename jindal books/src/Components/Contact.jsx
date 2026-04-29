import { useState } from "react";
import styles from "../Styles/Contact.module.css";

const Contact = () => {

  const [showPopup, setShowPopup] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  /* NEW: error state */
  const [errors, setErrors] = useState({});


const handleChange = (e) => {

  const { name, value } = e.target;

  let errorMessage = "";

  /* NAME VALIDATION */
 if (name === "name") {

  /* allow only letters and spaces */
  if (!/^[A-Za-z\s]*$/.test(value)) {

    setErrors({
      ...errors,
      name: "Digits and special characters are not allowed"
    });

    return; // stop invalid typing immediately

  }

}

  /* EMAIL VALIDATION */
 if (name === "email") {

  const cleanValue = value.replace(/\s/g, "");

  /* block digit or special character at start */
  if (/^[^A-Za-z]/.test(cleanValue)) {

    setErrors({
      ...errors,
      email: "Enter valid email address"
    });

    return; // stop invalid typing

  }

  /* allow only letters numbers @ . */
  if (!/^[A-Za-z0-9.@]*$/.test(cleanValue)) {

    setErrors({
      ...errors,
      email: "Enter valid email address"
    });

    return;

  }

  /* only one @ allowed */
  if ((cleanValue.match(/@/g) || []).length > 1) {

    setErrors({
      ...errors,
      email: "Enter valid email address"
    });

    return;

  }

  /* format validation */
  if (
    cleanValue.length > 0 &&
    !validateEmail(cleanValue)
  ) {

    setErrors({
      ...errors,
      email: "Enter valid email address"
    });

  } else {

    setErrors({
      ...errors,
      email: ""
    });

  }

}

  /* SUBJECT VALIDATION */
  if (name === "subject") {

    if (!/^[A-Za-z0-9\s,.]*$/.test(value)) {

      errorMessage =
        "Special characters are not allowed";

    }

  }

  /* MESSAGE VALIDATION */
  /* MESSAGE VALIDATION */
if (name === "message") {

  /* stop typing after 200 characters */
  if (value.length > 200) {
    return;
  }

  /* minimum length validation */
  if (value.trim().length > 0 && value.trim().length < 5) {

    errorMessage =
      "Message must contain at least 5 characters";

  }

}

  setFormData({
    ...formData,
    [name]: value
  });

  setErrors({
    ...errors,
    [name]: errorMessage
  });

};


  /* EMAIL VALIDATION FUNCTION */
  const validateEmail = (email) => {

  /* remove spaces automatically */
  email = email.replace(/\s/g, "");

  /* cannot start with number */
  if (/^[0-9]/.test(email)) return false;

  /* allow only letters numbers @ . */
  if (!/^[A-Za-z0-9.@]*$/.test(email)) return false;

  /* only one @ allowed */
  if ((email.match(/@/g) || []).length !== 1) return false;

  /* proper email format */
  const pattern =
    /^[A-Za-z][A-Za-z0-9.]*@[A-Za-z]+\.[A-Za-z]{2,}$/;

  return pattern.test(email);
};


  /* FORM VALIDATION FUNCTION */
  const validateForm = () => {

    let newErrors = {};

    if (!/^[A-Za-z\s]{2,50}$/.test(formData.name.trim())) {
  newErrors.name =
    "Enter valid name (letters only)";
}

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email";
    } 
    else if (!validateEmail(formData.email)) {
      newErrors.email = "Enter valid email (must include @ and .)";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Please enter subject";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };


  const resetForm = () => {

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    setErrors({});

  };


  /* HANDLE SUBMIT BUTTON */
  const handleSubmit = () => {

    if (validateForm()) {
      setShowPopup(true);
    }

  };


  const handleWhatsApp = () => {

    const text = `Name: ${formData.name}%0AEmail: ${formData.email}%0ASubject: ${formData.subject}%0AMessage: ${formData.message}`;

    window.open(`https://wa.me/9928116938?text=${text}`, "_blank");

    resetForm();
    setShowPopup(false);

  };


  const handleEmail = () => {

    const subject = encodeURIComponent(
      formData.subject || "Contact From Website"
    );

    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {

      window.location.href =
        `mailto:jindalbookdepotkota@gmail.com?subject=${subject}&body=${body}`;

    } else {

      window.open(
        `https://mail.google.com/mail/?view=cm&fs=1&to=jindalbookdepotkota@gmail.com&su=${subject}&body=${body}`,
        "_blank"
      );

    }

    resetForm();
    setShowPopup(false);

  };

  const handleEnterKey = (e, nextFieldName) => {

  if (e.key === "Enter") {

    e.preventDefault();

    const nextField =
      document.querySelector(
        `[name="${nextFieldName}"]`
      );

    if (nextField) nextField.focus();

  }

};

  return (
    <>
      {/* ===== PARALLAX BANNER ===== */}
      <section className={styles.banner}>
        <div className={styles.bannerOverlay}>
          <h1>Contact Us</h1>
          <p>Home / Contact Us</p>
        </div>
      </section>


      {/* ===== Contact Section ===== */}
      <section className={styles.contactSection}>
        <div className={styles.container}>
          
          {/* INFO FIRST (MOBILE ORDER FIX ALREADY DONE) */}
          <div className={styles.infoBox}>
            <span className={styles.smallTitle}>Contact Us</span>
            <h2>Get In Touch</h2>
            <p>
              Feel free to reach out to us for any queries related to study
              materials, orders, or support. We are always happy to help you.
            </p>

            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <img src="/icons/phone.png" />
                <div>
                  <h5>Call Us</h5>
                  <span>+91 9928116938</span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <img src="/icons/mail.png" />
                <div>
                  <h5>Email Us</h5>
                  <span>jindalbookdepotkota@gmail.com</span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <img src="/icons/website.png" />
                <div>
                  <h5>Website</h5>
                  <span>www.bookshop.com</span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <img src="/icons/add.png" />
                <div>
                  <h5>Address</h5>
                  <span>
                    Address 1-A-29, Shop no-4 , Talwandi Circle, Kota (Raj)
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.social}>
              <img src="/icons/facebook.png" />
              <img src="/icons/twitter.png" />
              <img src="/icons/instagram.png" />
              <img src="/icons/linkedin.png" />
            </div>
          </div>


          {/* FORM */}
          <div className={styles.formBox}>

          

<h4>Your Name</h4>

<input
  name="name"
  value={formData.name}
  onChange={handleChange}
  onKeyDown={(e) =>
    handleEnterKey(e, "email")
  }
/>
 {errors.name && (
  <p className={styles.error}>{errors.name}</p>
)}


            <h4>Your Email</h4>
           <input
  name="email"
  value={formData.email}
  onChange={handleChange}
  onKeyDown={(e) =>
    handleEnterKey(e, "subject")
  }
/>
            {errors.email && (
              <p className={styles.error}>{errors.email}</p>
            )}


            <h4>Subject</h4>
           <input
  name="subject"
  value={formData.subject}
  onChange={handleChange}
  onKeyDown={(e) =>
    handleEnterKey(e, "message")
  }
/>
            {errors.subject && (
              <p className={styles.error}>{errors.subject}</p>
            )}


            <h4>Your Message</h4>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
            />
            {errors.message && (
              <p className={styles.error}>{errors.message}</p>
            )}


          <button
  onClick={() => {

    validateForm(); // show required field errors

    if (
      formData.name &&
      formData.email &&
      formData.subject &&
      formData.message &&
      !errors.name &&
      !errors.email &&
      !errors.subject &&
      !errors.message
    ) {
      handleSubmit();
    }

  }}
>
  Send Message
</button>
          </div>

        </div>
      </section>


      {/* ===== MAP ===== */}
     <section className={styles.mapSection} style={{ position: "relative" }}>

  {/* Location label top-left */}
  <div
    style={{
      position: "absolute",
      top: "15px",
      left: "15px",
      background: "#ffffff",
      padding: "8px 14px",
      borderRadius: "6px",
      fontWeight: "600",
      fontSize: "14px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
      zIndex: 10
    }}
  >
    📍 Jindal Book Depot, Talwandi Circle, Kota (Raj)
  </div>

  {/* Google Map */}
  <iframe
    src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d2976.804385407611!2d75.8412303!3d25.146916899999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjXCsDA4JzQ4LjkiTiA3NcKwNTAnMjguNCJF!5e1!3m2!1sen!2sin!4v1774631335513!5m2!1sen!2sin"
    width="100%"
    height="450"
    style={{ border: 0 }}
    allowFullScreen
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  ></iframe>

</section>


      {/* ===== POPUP ===== */}
      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <h3>Send Message Via</h3>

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
              onClick={() => setShowPopup(false)}
            >
              Cancel
            </button>

          </div>
        </div>
      )}

    </>
  );
};

export default Contact;