import { Link, NavLink, useNavigate } from "react-router-dom";
import styles from "../Styles/Navbar.module.css";
import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import "../Styles/Auth.css";



const Navbar = () => {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showLoginMenu, setShowLoginMenu] = useState(false);
const [logoutMsg, setLogoutMsg] = useState("");
const [stationeryMenu, setStationeryMenu] = useState([]);
const [activeSub, setActiveSub] = useState(null);
useEffect(() => {
  const openStationeryDropdown = () => {
    setActiveSub("stationery");
  };

  window.addEventListener(
    "openStationeryMenu",
    openStationeryDropdown
  );

  return () => {
    window.removeEventListener(
      "openStationeryMenu",
      openStationeryDropdown
    );
  };
}, []);
const [searchTerm, setSearchTerm] = useState("");
const [adminNewCount, setAdminNewCount] = useState(0);
const location = useLocation();
useEffect(() => {
  if (location.pathname.startsWith("/search/")) {
    const keyword = location.pathname.split("/search/")[1];
    setSearchTerm(decodeURIComponent(keyword));
  } else {
    setSearchTerm(""); // clear when leaving search page
  }
}, [location.pathname]);
const categoryMenuRef = useRef(null);
const [showLogoutPopup,setShowLogoutPopup] = useState(false);


  const [cartCount, setCartCount] = useState(0);

  // ✅ NEW: user first name
  const [userName, setUserName] = useState("");

  const navigate = useNavigate();
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
const [adminId, setAdminId] = useState(sessionStorage.getItem("adminId"));
const userMenuRef = useRef(null);

useEffect(() => {
  const msg = sessionStorage.getItem("logoutMsg");

  if (msg && location.pathname === "/") {
    setLogoutMsg(msg);

    setTimeout(() => {
      setLogoutMsg("");
      sessionStorage.removeItem("logoutMsg");
    }, 2500);
  }
}, [location]);

useEffect(() => {
  const openMenu = () => {
    setActiveSub("stationery");
  };

  window.addEventListener("openStationeryMenu", openMenu);

  return () =>
    window.removeEventListener("openStationeryMenu", openMenu);
}, []);

useEffect(() => {

  const handleClickOutside = (event) => {
    if (
      userMenuRef.current &&
      !userMenuRef.current.contains(event.target)
    ) {
      setShowLoginMenu(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };

}, []);

useEffect(() => {
  const handleCartUpdate = () => {
    loadCartCount();
  };

  window.addEventListener("cartUpdated", handleCartUpdate);

  return () =>
    window.removeEventListener("cartUpdated", handleCartUpdate);
}, []);


  /* ================= SYNC LOGIN / LOGOUT ================= */
  useEffect(() => {
   const syncLogin = () => {
  setUserId(localStorage.getItem("userId"));
  setAdminId(sessionStorage.getItem("adminId"));
};
    window.addEventListener("storage", syncLogin);
window.addEventListener("userLogin", syncLogin);
window.addEventListener("adminLogin", syncLogin);

    return () => {
  window.removeEventListener("storage", syncLogin);
  window.removeEventListener("userLogin", syncLogin);
  window.removeEventListener("adminLogin", syncLogin);
};
  }, []);

  /* ================= FETCH USER NAME ================= */

  useEffect(() => {
  fetch("https://api.mahayashada.org/api/stationery/menu")
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setStationeryMenu(data.data);
      }
    });
}, []);


useEffect(() => {
  if (!adminId) return;

  const fetchCount = async () => {
    try {
      const res = await fetch(
        "https://api.mahayashada.org/api/orders/admin/new-count"
      );
      const data = await res.json();
      setAdminNewCount(data.count || 0);
    } catch (err) {
      console.log("Admin notification error:", err);
    }
  };

  fetchCount();

  const interval = setInterval(fetchCount, 10000); // refresh every 10s

  return () => clearInterval(interval);

}, [adminId]);

  useEffect(() => {
    const loadUserName = async () => {
      if (!userId) {
        setUserName("");
        return;
      }

      try {
        const res = await fetch(
          `https://api.mahayashada.org/api/users/${userId}`
        );
        const data = await res.json();

        if (data?.name) {
          // show only first name
          setUserName(data.name.split(" ")[0]);
        }
      } catch (err) {
        console.log("Navbar user fetch error", err);
      }
    };

    loadUserName();
  }, [userId]);

  const handleMenuClick = () => {
    setShowMobileMenu(false);
    setShowCategoryMenu(false);
    setShowLoginMenu(false);
  };

  /* ================= FETCH CART COUNT ================= */
 const loadCartCount = async () => {
  const currentUserId = localStorage.getItem("userId");

  if (!currentUserId) {
    setCartCount(0);
    return;
  }

  try {
    const res = await fetch(
      `https://api.mahayashada.org/api/cart/${currentUserId}`
    );
    const data = await res.json();

    const totalQty = data.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    setCartCount(totalQty);
  } catch (err) {
    console.log("Cart count error", err);
  }
};

useEffect(() => {

  const handleClickOutsideCategory = (event) => {

    if (
      categoryMenuRef.current &&
      !categoryMenuRef.current.contains(event.target)
    ) {
      setShowCategoryMenu(false);
    }

  };

  document.addEventListener("mousedown", handleClickOutsideCategory);

  return () => {
    document.removeEventListener("mousedown", handleClickOutsideCategory);
  };

}, []);
  useEffect(() => {
    loadCartCount();
  }, [userId]);

  useEffect(() => {
    window.addEventListener("cartUpdated", loadCartCount);
    return () =>
      window.removeEventListener("cartUpdated", loadCartCount);
  }, []);

  return (
    <>
      {/* ================= MAIN NAVBAR ================= */}
      {logoutMsg && (
  <div className={styles.logoutToast}>
    {logoutMsg}
  </div>
)}
<header className={styles.navbar}>
  {adminId && adminNewCount > 0 && (
  <div
    className={styles.adminNotification}
    onClick={() => navigate("/orders-admin")}
  >
   <span className={styles.bellIcon}>
  <img src="/icons/bell.png" alt="notification" />
</span>

    <span className={styles.adminText}>
      {adminNewCount} New Order(s)
    </span>
  </div>
)}

  <div className={styles.logo}>
    <Link to="/" onClick={handleMenuClick}>
      <img src="/icons/book.png" alt="Logo" />
      <span>Jindal Book Depot</span>
    </Link>
  </div>

  {/* SEARCH */}
  <div className={styles.searchBox}>
    <input
      type="text"
      placeholder="Search products..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
     onKeyDown={(e) => {
  if (e.key === "Enter") {

   const value = searchTerm.trim().toLowerCase();

if (!value) {
  alert("Please enter search text");
  return;
}

if (value === "stationery") {
  window.dispatchEvent(new Event("openStationeryMenu"));
  return;
}

if (value.length < 3) {
  alert("Please enter at least 3 characters");
  return;
}

navigate(`/search/${encodeURIComponent(value)}`);
  }
}}
    />

   <button
  onClick={() => {
    if (searchTerm.trim() === "") {
      alert("Please enter search text");
      return;
    }

    navigate(`/search/${encodeURIComponent(searchTerm)}`);
  }}
>
      <img src="/icons/search.png" alt="search" />
    </button>
  </div>

  {/* ICONS */}
  <div className={styles.actions}>

    {/* LOGIN / REGISTER */}
    {!userId && !adminId && (
      <div className={styles.authButtons} ref={userMenuRef}>

        <button
  className={styles.loginBtn}
  onClick={() => navigate("/user-login")}
>
  Login
</button>

        <Link
          to="/user-register"
          className={styles.registerBtn}
          onClick={handleMenuClick}
        >
          Register New User
        </Link>

      </div>
    )}

    {/* USER OR ADMIN ICON */}
    {(userId || adminId) && (
  <div className={styles.userMenu} ref={userMenuRef}>

    {/* Username beside icon */}
    <span className={styles.userName}>
      {userId ? `Hi, ${userName}` : "Hi, Admin"}
    </span>

    <img
      src="/icons/user.png"
      alt="user"
      onClick={(e) => {
        e.stopPropagation();
        setShowLoginMenu(!showLoginMenu);
      }}
    />

    {showLoginMenu && (
      <div className={styles.loginDropdown}>

        {/* USER MENU */}
        {userId && !adminId && (
          <>
            <div className={styles.dropdownUser}>
              Hi, {userName}
            </div>

            <Link to="/useraccount" onClick={handleMenuClick}>
              <span className={styles.ddIcon}>
                <img src="/icons/info.png" alt="" />
              </span>
              <span className={styles.ddText}>Profile Information</span>
            </Link>

            <Link to="/orders" onClick={handleMenuClick}>
              <span className={styles.ddIcon}>
                <img src="/icons/order.png" alt="" />
              </span>
              <span className={styles.ddText}>My Orders</span>
            </Link>

            <Link to="/wishlist" onClick={handleMenuClick}>
              <span className={styles.ddIcon}>
                <img src="/icons/heart.png" alt="" />
              </span>
              <span className={styles.ddText}>My Wishlist</span>
            </Link>

            <Link to="/cart" onClick={handleMenuClick}>
              <span className={styles.ddIcon}>
                <img src="/icons/cart.png" alt="" />
              </span>
              <span className={styles.ddText}>Cart</span>
            </Link>

            <button
              className={styles.logoutBtn}
              onClick={() => setShowLogoutPopup(true)}
            >
              <span className={styles.ddIcon}>
              </span>
              <span className={styles.ddText}>Logout</span>
            </button>
          </>
        )}
{/* ADMIN MENU */}
{adminId && !userId && (
  <>
    <div className={styles.dropdownUser}>
      Hi, Admin
    </div>

    <Link to="/admin-account" onClick={handleMenuClick}>
      <span className={styles.ddIcon}>
        <img src="/icons/info.png" alt="" />
      </span>
      <span className={styles.ddText}>Admin Account</span>
    </Link>

    <Link to="/add-product" onClick={handleMenuClick}>
      <span className={styles.ddIcon}>
        <img src="/icons/addd.png" alt="" />
      </span>
      <span className={styles.ddText}>Add Product</span>
    </Link>

    <Link to="/orders-admin" onClick={handleMenuClick}>
      <span className={styles.ddIcon}>
        <img src="/icons/view.png" alt="" />
      </span>
      <span className={styles.ddText}>View Users</span>
    </Link>

    <button
      className={styles.logoutBtn}
      onClick={() => setShowLogoutPopup(true)}
    >
      <span className={styles.ddIcon}>
      </span>
      <span className={styles.ddText}>Logout</span>
    </button>
  </>
)}
          </div>
        )}

      </div>
    )}

    {/* WISHLIST */}
    <Link to="/wishlist" onClick={handleMenuClick}>
      <img src="/icons/heart.png" alt="wishlist" />
    </Link>

    {/* CART FOR USER */}
    {!adminId && (
      <Link
        to="/cart"
        className={styles.cart}
        onClick={handleMenuClick}
      >
        <img src="/icons/cart.png" alt="cart" />
        <span>{cartCount}</span>
      </Link>
    )}

    {/* DATABASE ICON FOR ADMIN */}
    {adminId && (
      <Link
        to="/admin/books-data"
        className={styles.cart}
        onClick={handleMenuClick}
      >
        <img src="/icons/database.png" alt="database" />
      </Link>
    )}

  </div>
</header>

      {/* ================= CATEGORY + MENU BAR ================= */}
      <nav className={styles.menuBar}>
        <div
  className={styles.menuLeft}
  ref={categoryMenuRef}
>
          <button
            className={styles.categoryBtn}
            onClick={() =>
              setShowCategoryMenu(!showCategoryMenu)
            }
          >
            <img src="/icons/apps.png" alt="menu" />
            Categories
          </button>

         {showCategoryMenu && (
  <div className={styles.categoryMenu}>

    {/* CATEGORY CLOSE BUTTON */}
    <button
      className={styles.categoryClose}
      onClick={() => setShowCategoryMenu(false)}
    >
      ✕
    </button>
              <ul>

                <li>
  <Link to="/category/jee" onClick={handleMenuClick}>
    JEE Books
  </Link>
</li>

<li>
  <Link to="/category/neet" onClick={handleMenuClick}>
    NEET Books
  </Link>
</li>
                <li>
  <Link to="/category/foundation" onClick={handleMenuClick}>
    Foundation Material
  </Link>
</li>

<li>
  <Link to="/category/test-papers" onClick={handleMenuClick}>
    Test Papers
  </Link>
</li>

<li>
  <Link to="/category/pyq" onClick={handleMenuClick}>
    Previous Year Questions
  </Link>
</li>

<li>
  <Link to="/category/ncert" onClick={handleMenuClick}>
    NCERT
  </Link>
</li>

<li>
  <Link to="/category/novels" onClick={handleMenuClick}>
    Novels
  </Link>
</li>

<li>
  <Link to="/category/table-lamps" onClick={handleMenuClick}>
    Table Lamps
  </Link>
</li>


<li>
  <Link to="/category/reference-books" onClick={handleMenuClick}>
    Ref. Books / Guides
  </Link>
</li>

<li>
  <Link to="/category/competitive" onClick={handleMenuClick}>
    Competitive Exam Books
  </Link>
</li>

<li className={styles.categoryStationeryItem}>
  <span
    onClick={() =>
      setActiveSub(activeSub === "categoryStationery" ? null : "categoryStationery")
    }
  >
    Stationery
  </span>

  {activeSub === "categoryStationery" && (
    <ul className={styles.categorySubMenu}>
      {stationeryMenu.map(item => (
        <li key={item.name}>

          {/* First Level (Notebook / Pens) */}
          <span>{item.name}</span>

          {/* Second Level */}
          <ul className={styles.categorySecondLevel}>
            {item.children.map(child => (
              <li key={child.slug}>
                <Link
                  to={`/stationery/${child.slug}`}
                  onClick={() => {
                    setActiveSub(null);
                    handleMenuClick();
                  }}
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>

        </li>
      ))}
    </ul>
  )}
</li>
              </ul>
            </div>
          )}
        </div>

        {/* DESKTOP MENU LINKS */}
        <ul className={styles.menuLinks}>
          <li><NavLink to="/" end>Home</NavLink></li>
          {adminId ? (
  <li>
    <NavLink to="/add-product">
      Add Product
    </NavLink>
  </li>
) : (
  <li>
    <NavLink to="/">
      About
    </NavLink>
  </li>
)}
          <li><NavLink to="/category/competitive">Competitive Exam Books</NavLink></li>
          <li
  className={styles.stationeryItem}
  onMouseEnter={() => setActiveSub("stationery")}
  onMouseLeave={() => setActiveSub(null)}
>
 <span className={styles.menuLinkText}>
  Stationery
  <img
    src="/icons/down.png"
    alt="dropdown"
    className={styles.dropdownIcon}
  />
</span>

  {activeSub === "stationery" && (
    <div className={styles.stationeryDropdown}>
      <ul>
        {stationeryMenu.map(item => (
          <li key={item.name} className={styles.firstLevel}>
            <span>{item.name}</span>

            <ul className={styles.secondLevel}>
              {item.children.map(child => (
                <li key={child.slug}>
                  <Link
                    to={`/stationery/${child.slug}`}
                    onClick={handleMenuClick}
                  >
                    {child.name}
                  </Link>
                </li>
              ))}
            </ul>

          </li>
        ))}
      </ul>
    </div>
  )}
</li>


          {!adminId && (
  <li>
    <NavLink to="/contact">Contact</NavLink>
  </li>
)}
 
{adminId ? (
  <li>
    <NavLink to="/admin-book-requests">
      Book Requests
    </NavLink>
  </li>
) : (
  <li>
    <NavLink to="/requestbook">
      Request Your Books
    </NavLink>
  </li>
)}
{adminId && (
  <li>
    <NavLink to="/admin/delivery">
      Delivery Charges
    </NavLink>
  </li>
)}

        </ul>

        {/* RIGHT */}
        {/* RIGHT */}
<div className={styles.menuRight}>

  {adminId ? (

    <button
      className={styles.dashboardBtn}
      onClick={() => navigate("/admin-dashboard")}
    >
      Dashboard
    </button>

  ) : (

    <div className={styles.support}>
      <strong>+91 9928116938</strong>
      <small>24/7 Support Center</small>
    </div>

  )}

  <button
    className={styles.hamburger}
    onClick={() =>
      setShowMobileMenu(!showMobileMenu)
    }
  >
    ☰
  </button>

</div>
      </nav>

      {/* ================= MOBILE MENU ================= */}
     {showMobileMenu && (
  <div className={styles.mobileMenu}>

    {/* CLOSE BUTTON */}
    <button
      className={styles.mobileClose}
      onClick={() => setShowMobileMenu(false)}
    >
      ✕
    </button>
          <ul>
            <li><Link to="/" onClick={handleMenuClick}>Home</Link></li>
           {adminId ? (
  <li>
    <NavLink to="/add-product">
      Add Product
    </NavLink>
  </li>
) : (
  <li>
    <NavLink to="/">
      About
    </NavLink>
  </li>
)}

            <li><Link to="/category/competitive" onClick={handleMenuClick}>Competitive Exam Books</Link></li>
            <li className={styles.stationeryItem}>
  <span
  className={styles.mobileStationery}
  onClick={() =>
    setActiveSub(
      activeSub === "stationery" ? null : "stationery"
    )
  }
>
  Stationery
  <img
    src="/icons/down.png"
    alt="dropdown"
    className={styles.dropdownIcon}
  />
</span>

  {activeSub === "stationery" && (
    <div className={styles.stationeryDropdown}>
      <ul>
        {stationeryMenu.map(item => (
          <li key={item.name}>
            <span
  onClick={() => setActiveSub(null)}
>
  {item.name}
</span>

            <ul className={styles.secondLevel}>
              {item.children.map(child => (
                <li key={child.slug}>
                  <Link
  to={`/stationery/${child.slug}`}
  onClick={() => {
    setActiveSub(null);   // 🔥 CLOSE DROPDOWN
    handleMenuClick();
  }}
>

                    {child.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )}
</li>


            {!adminId && (
  <li>
    <Link to="/contact" onClick={handleMenuClick}>
      Contact
    </Link>
  </li>
)}
           {adminId ? (
  <li>
    <Link to="/admin-book-requests" onClick={handleMenuClick}>
      Book Requests
    </Link>
  </li>
) : (
  <li>
    <Link to="/requestbook" onClick={handleMenuClick}>
      Request Your Books
    </Link>
  </li>
)}
{adminId && (
  <li>
    <Link to="/admin/delivery" onClick={handleMenuClick}>
      Delivery Charges
    </Link>
  </li>
)}
            <li className={styles.mobileSupport}>
        <a href="tel:+919928116938">
          📞 +91 9928116938
        </a>
      </li>
      
          </ul>
        </div>
      )}

      {showLogoutPopup && (

<div className="globalPopupOverlay">

  <div className="globalPopup">

    <div className="popupIcon">!</div>

    <div className="popupTitle">
      Logout Confirmation
    </div>

    <div className="popupText">
      Are you sure you want to logout?
    </div>

    <div className="popupButtons">

      <button
        className="popupYes"
        onClick={() => {

          if(userId){
            localStorage.removeItem("userId");
            window.dispatchEvent(new Event("userLogin"));
          }

         if(adminId){
  sessionStorage.removeItem("adminId");
  window.dispatchEvent(new Event("adminLogin"));
}

          setShowLogoutPopup(false);
        navigate("/", { replace: true });
window.history.pushState(null, "", "/");

        }}
      >
        Yes Logout
      </button>

      <button
        className="popupCancel"
        onClick={() => setShowLogoutPopup(false)}
      >
        Cancel
      </button>

    </div>

  </div>

</div>

)}

    </>
  );
};

export default Navbar;
