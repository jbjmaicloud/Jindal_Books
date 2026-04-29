import { Routes, Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import NetworkStatus from "./Components/NetworkStatus";
import AdminProtectedRoute from "./Components/AdminProtectedRoute";
// COMMON COMPONENTS
import NotFound from "./Pages/NotFound";
import FloatingContactButton from "./Components/FloatingContactButton";
import ScrollToTop from "./Components/ScrollToTop";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import BookDetails from "./Pages/BookDetails";
import StationeryPage from "./Pages/StationeryPage";
import Cart from "./Components/Cart";
import Wishlist from "./Components/Wishlist";
import Invoice from "./Pages/Invoice";
import SearchPage from "./Data/SearchPage.jsx";
import Checkout from "./Pages/Checkout";
import Payment from "./Pages/Payment";
import MyOrders from "./Pages/MyOrders";
import AdminAccount from "./Pages/AdminAccount";
import AdminOrders from "./Pages/AdminOrders";
import OrderDetails from "./Pages/OrderDetails";
import AdminUserOrders from "./Pages/AdminUserOrders";
import AdminBookRequests from "./Pages/AdminBookRequests";
import StationeryDetails from "./Pages/StationeryDetails";
import AddProduct from "./Pages/AddProduct";
import AdminTodaySales from "./Pages/AdminTodaySales";
import AdminLowStock from "./Pages/AdminLowStock";

import AdminDashboardHome from "./Pages/AdminDashboardHome";
import AdminTodayOrders from "./Pages/AdminTodayOrders";
import AdminAllOrders from "./Pages/AdminAllOrders";
import AdminAllInvoices from "./Pages/AdminAllInvoices";
import AdminTodaySummary from "./Pages/AdminTodaySummary";
import AdminBooksData from "./Pages/AdminBooksData";

// PAGES / COMPONENTS
import Home from "./Components/Home";
import Carousel from "./Components/Carousel";
import Contact from "./Components/Contact";
import RequestBook from "./Components/RequestBook";

// USER AUTH
import UserLogin from "./Pages/UserLogin";
import UserRegister from "./Pages/UserRegister";
import ProtectedRoute from "./Components/ProtectedRoute";
import UserAccount from "./Pages/UserAccount";
import AdminEditProduct from "./Pages/AdminEditProduct";
import UserOrdersTable from "./Pages/UserOrdersTable";

import UserForgotPassword from "./Pages/UserForgotPassword";
import UserResetPassword from "./Pages/UserResetPassword";
import UserVerifyOtp from "./Pages/UserVerifyOtp";
import OrderTracking from "./Pages/OrderTracking";

// ADMIN AUTH
import AdminDeliverySettings from "./Pages/AdminDeliverySettings";
import CategoryPage from "./Pages/CategoryPage";
import ViewAllPage from "./Components/ViewAllPage";

export default function App() {

   const navigate = useNavigate();

  useEffect(() => {
    if (window.location.search) {
      navigate("/");
    }
  }, []);


  return (
    <div className="app-root">
      <Navbar />
      <ScrollToTop />
  <NetworkStatus />
      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* OPTIONAL / GENERAL */}
        <Route path="/carousel" element={<Carousel />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/requestbook" element={<RequestBook />} />
        <Route path="/book/:id" element={<BookDetails />} />
        <Route path="/invoice/:orderId" element={<Invoice />} />
 <Route path="/stationery/:type" element={<StationeryPage />} />
<Route path="/stationery/:type/:brand" element={<StationeryPage />} />
<Route
  path="/admin-dashboard"
  element={
    <AdminProtectedRoute>
      <AdminDashboardHome />
    </AdminProtectedRoute>
  }
/>
<Route path="/search/:keyword" element={<SearchPage />} />
<Route path="/admin-account" element={  
  <AdminAccount /> } />
<Route path="/orders-admin" element={<AdminOrders /> } />
<Route path="/orders" element={<UserOrdersTable />} />
<Route path="/admin-user-orders" element={<AdminUserOrders /> } />
<Route path="/admin-user-orders/:userId" element={<AdminUserOrders />} />
<Route path="/admin-book-requests" element={<AdminBookRequests />} />
<Route path="/add-product" element={<AddProduct /> } />
<Route path="/admin-today-sales" element={<AdminTodaySales />} />
<Route path="/admin-all-orders" element={<AdminAllOrders />} />
<Route path="/admin-today-orders" element={<AdminTodayOrders/>}/>
<Route path="/admin-all-invoices" element={<AdminAllInvoices />} />
<Route path="/admin-low-stock" element={<AdminLowStock />} />
<Route path="/admin-today-summary" element={<AdminTodaySummary />} />
<Route path="/admin/delivery" element={<AdminDeliverySettings />} />
<Route path="/admin/books-data" element={<AdminBooksData />} />
<Route
  path="/admin/edit/:type/:id"
  element={<AdminEditProduct />}
/>
<Route path="/admin-invoice/:orderId" element={<Invoice />} />
<Route path="/stationery/item/:id" element={<StationeryDetails />} />

<Route
  path="/useraccount"
  element={
    <ProtectedRoute>
      <UserAccount />
    </ProtectedRoute>
  }
/>
<Route path="/order-tracking/:orderId" element={<OrderTracking />} />
<Route path="/verify-otp" element={<UserVerifyOtp />} />

<Route path="/checkout" element={<Checkout />} />
<Route path="/payment" element={<Payment />} />
<Route path="/orders" element={<MyOrders />} />
<Route path="/order-details/:orderId" element={<OrderDetails />} />

        {/* USER AUTH */}
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/user-register" element={<UserRegister />} />
        <Route path="/user-forgot-password" element={<UserForgotPassword />} />
        <Route path="/user-reset-password" element={<UserResetPassword />} />

        <Route path="/cart" element={<Cart />} />
<Route path="/wishlist" element={<Wishlist />} />

        <Route path="/category/:category" element={<CategoryPage />} />
        <Route path="/view-all/:type" element={<ViewAllPage />} />
 <Route path="*" element={<NotFound />} />
      </Routes>
     

      <FloatingContactButton />
      <Footer />

    </div>
  );
}
