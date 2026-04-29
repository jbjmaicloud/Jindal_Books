import { useNavigate } from "react-router-dom";
import "../Styles/AdminLanding.css";

const AdminLanding = () => {

  const navigate = useNavigate();

  return (
    <section
      className="adminLanding"
      style={{
        backgroundImage: "url('/carousel/admin.jpg')"
      }}
    >
      
      {/* Dark Overlay */}
      <div className="adminOverlay">

        <div className="adminContent">

          <h1 className="adminTitle">
            Welcome Admin
          </h1>

          <p className="adminDesc">
            Manage your bookstore easily with the admin dashboard.
            Track orders, manage products, monitor sales, and control
            your store from one powerful panel.
          </p>

          <button
            className="dashboardBtn"
            onClick={() => navigate("/admin-dashboard")}
          >
            View Dashboard
          </button>

        </div>

      </div>

    </section>
  );
};

export default AdminLanding;