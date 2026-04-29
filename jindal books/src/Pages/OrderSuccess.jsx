import { Link } from "react-router-dom";


const OrderSuccess = () => {
  return (
    <div style={{ textAlign: "center", padding: "40px" }}>
      <h1>🎉 Order Placed Successfully</h1>
      <p>Your order has been confirmed.</p>
      <Link to="/my-orders">View My Orders</Link>
    </div>
  );
};

export default OrderSuccess;