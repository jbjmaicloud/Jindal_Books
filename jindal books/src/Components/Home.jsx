import { useState, useEffect } from "react";
import RequestBook from "../Components/RequestBook";
import Carousel from "../Components/Carousel";
import ProductSection from "../Components/ProductSection";
import ReasonsToFollow from "../Components/ReasonsToFollow";
import Testimonials from "../Components/Testimonials";
import ServicesSection from "../Components/ServicesSection";
import AdminLanding from "../Pages/AdminLanding";
import { Navigate } from "react-router-dom";
import "../Styles/Home.css";
import notificationStyles from "../Styles/UserAccount.module.css";
import contactStyles from "../Styles/Contact.module.css";


const Home = () => {
  /* ================= CONTACT STATE ================= */
  const [showPopup, setShowPopup] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
const isAdmin = !!sessionStorage.getItem("adminId");
if (isAdmin && !sessionStorage.getItem("adminId")) {
  return <Navigate to="/" replace />;
}
  const [books, setBooks] = useState([]);
const userId = localStorage.getItem("userId");

const [showNotification, setShowNotification] = useState(false);
const [notificationId, setNotificationId] = useState(null);
const [bookTitle, setBookTitle] = useState("");
useEffect(() => {
  Promise.all([
    fetch("https://api.mahayashada.org/api/books").then(res => res.json()),
    fetch("https://api.mahayashada.org/api/stationery/all")
      .then(res => res.json())
      .then(data => data.data)
  ])
    .then(([booksData, itemsData]) => {

      const allProducts = [
        ...(Array.isArray(booksData) ? booksData : []),
        ...(Array.isArray(itemsData) ? itemsData : [])
      ];

      setBooks(allProducts);
    })
    .catch(err => {
      console.error("Fetch error:", err);
      setBooks([]);
    });
}, []);


useEffect(() => {

  const checkNotification = async () => {

    if (!userId) return;

    try {

      const res = await fetch(
        `https://api.mahayashada.org/api/requestbook/user/${userId}`
      );

      const data = await res.json();

     if (data.length > 0) {

  setShowNotification(true);
  setNotificationId(data[0].id);
  setBookTitle(data[0].book_title);

  // Auto hide popup after 5 seconds
  setTimeout(async () => {

    setShowNotification(false);

    // Mark notification as seen automatically
    await fetch(
      `https://api.mahayashada.org/api/requestbook/user/mark-seen/${data[0].id}`,
      {
        method: "PUT"
      }
    );

  }, 5000);

}

    } catch (err) {

      console.log(err);

    }

  };

  checkNotification();

}, [userId]);


const closeNotification = async () => {

  setShowNotification(false);

  await fetch(
    `https://api.mahayashada.org/api/requestbook/user/mark-seen/${notificationId}`,
    {
      method: "PUT"
    }
  );

};

// 🔹 JEE books (by NAME)
const jeeBooks = books.filter(b =>
  (b.name || "").toLowerCase().includes("jee")
);

// 🔹 NEET books (by NAME)
const neetBooks = books.filter(b =>
  (b.name || "").toLowerCase().includes("neet")
);

// 🔹 School + Olympiad books (by CATEGORY)
// 🔹 Stationery items
const stationeryItems = books.filter(
  b => b.main_category?.toLowerCase() === "stationery"
);

// 🔹 Latest books (last added)
const latestBooks = books
  .filter(b => b.id)
  .sort((a, b) => b.id - a.id)
  .slice(0, 30);


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  const handleWhatsApp = () => {
    const text = `Name: ${formData.name}%0AEmail: ${formData.email}%0ASubject: ${formData.subject}%0AMessage: ${formData.message}`;
    window.open(`https://wa.me/919928116938?text=${text}`, "_blank");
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
      window.location.href = `mailto:jindalbookdepotkota@gmail.com?subject=${subject}&body=${body}`;
    } else {
      window.open(
        `https://mail.google.com/mail/?view=cm&fs=1&to=jindalbookdepotkota@gmail.com&su=${subject}&body=${body}`,
        "_blank"
      );
    }

    resetForm();
    setShowPopup(false);
  };

  return (
    <div className="home">
      {/* ================= CAROUSEL ================= */}
     {/* ================= CAROUSEL / ADMIN BOXES ================= */}

{isAdmin ? (
  <AdminLanding />
) : (
  <Carousel />
)}

      {/* ================= PRODUCTS ================= */}
      <ProductSection
  title="Best Selling JEE Books"
  products={jeeBooks.slice(0, 4)}
  viewMoreLink="/view-all/jee"
/>

<ProductSection
  title="Best Selling NEET Books"
  products={neetBooks.slice(0, 4)}
  viewMoreLink="/view-all/neet"
/>

<ProductSection
  title="Best Selling Stationery"
  products={stationeryItems.slice(0, 4)}
  viewMoreLink="/view-all/stationery"
/>

<ProductSection
  title="Latest Release"
  products={latestBooks.slice(0, 4)}
  viewMoreLink="/view-all/latest"
/>


      {/* ================= OTHER SECTIONS ================= */}
      <ReasonsToFollow />
      <ServicesSection />
    


      {/* ================= CONTACT SECTION (INLINE) ================= */}
     {/* ================= CONTACT SECTION (INLINE) ================= */}
{!isAdmin && (
<section className={contactStyles.contactSection}>
      
  <div className={contactStyles.container}>
          
    {/* INFO */}
    <div className={contactStyles.infoBox}>
      <span className={contactStyles.smallTitle}>Contact Us</span>
      <h2>Get In Touch</h2>
      <p>
        Feel free to reach out to us for any queries related to study
        materials, orders, or support. We are always happy to help you.
      </p>

      <div className={contactStyles.infoGrid}>
        <div className={contactStyles.infoItem}>
          <img src="/icons/phone.png" />
          <div>
            <h5>Call Us</h5>
            <span>+91 9928116938</span>
          </div>
        </div>

        <div className={contactStyles.infoItem}>
          <img src="/icons/mail.png" />
          <div>
            <h5>Email Us</h5>
            <span>jindalbookdepotkota@gmail.com</span>
          </div>
        </div>

        <div className={contactStyles.infoItem}>
          <img src="/icons/website.png" />
          <div>
            <h5>Website</h5>
            <span>www.bookshop.com</span>
          </div>
        </div>

        <div className={contactStyles.infoItem}>
          <img src="/icons/add.png" />
          <div>
            <h5>Address</h5>
            <span>Mumbai, Maharashtra, India</span>
          </div>
        </div>
      </div>

      <div className={contactStyles.social}>
        <img src="/icons/facebook.png" />
        <img src="/icons/twitter.png" />
        <img src="/icons/instagram.png" />
        <img src="/icons/linkedin.png" />
      </div>
    </div>

    {/* FORM */}
    <div className={contactStyles.formBox}>
      <h4>Your Name</h4>
      <input
        name="name"
        value={formData.name}
        onChange={handleChange}
      />

      <h4>Your Email</h4>
      <input
        name="email"
        value={formData.email}
        onChange={handleChange}
      />

      <h4>Subject</h4>
      <input
        name="subject"
        value={formData.subject}
        onChange={handleChange}
      />

      <h4>Your Message</h4>
      <textarea
        name="message"
        value={formData.message}
        onChange={handleChange}
      />

      <button onClick={() => setShowPopup(true)}>
        Send Message
      </button>
    </div>

  </div>
</section>
)}

{/* ================= POPUP ================= */}
{showPopup && (
  <div className={contactStyles.popupOverlay}>
    <div className={contactStyles.popup}>
      <h3>Send Message Via</h3>

      <button
        className={contactStyles.whatsapp}
        onClick={handleWhatsApp}
      >
        WhatsApp
      </button>

      <button
        className={contactStyles.email}
        onClick={handleEmail}
      >
        Email
      </button>

      <button
        className={contactStyles.cancel}
        onClick={() => setShowPopup(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}

{!isAdmin && (
<>
{showNotification && (

<div className={notificationStyles.notificationOverlay}>

  <div className={notificationStyles.notificationPopup}>

    <div className={notificationStyles.notificationIcon}>
      📚
    </div>

    <h3>
      Book Available!
    </h3>

   <p>
Your requested book "<strong>{bookTitle}</strong>" is now available.
Check on latest books.
</p>

    <button
      onClick={closeNotification}
      className={notificationStyles.notificationBtn}
    >
      Close
    </button>

  </div>

</div>

)}

<RequestBook />
</>
)}

<Testimonials />
    
    </div>
  );
};

export default Home;
