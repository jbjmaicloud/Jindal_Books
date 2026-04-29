import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "../Styles/AdminOrders.module.css";

const AdminUserOrders = () => {
  const { userId } = useParams();
  const [orders, setOrders] = useState([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState({});
  const navigate = useNavigate();

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    if (!userId) return;

    fetch(`https://api.mahayashada.org/api/orders/admin/user/${userId}`)
      .then(res => res.json())
      .then(data => setOrders(data || []))
      .catch(err => console.log("Fetch error:", err));

  }, [userId]);

  /* ================= FORMAT PRODUCTS ================= */
  const formatProducts = (products) => {
    if (!products) return "";

    return products
      .split("||")
      .slice(0, 5) // limit items (optional)
      .map((p, i) => {
        const words = p.trim().split(" ").slice(0, 3).join(" ");
        return `${i + 1}. ${words}...`;
      })
      .join("\n");
  };

  /* ================= UPDATE STATUS ================= */
  const updateStatus = async (orderId, status) => {
    try {
      const res = await fetch(
        `https://api.mahayashada.org/api/orders/admin/update-status/${orderId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status })
        }
      );

      if (!res.ok) return;

      await res.json();

      // refresh
      fetch(`https://api.mahayashada.org/api/orders/admin/user/${userId}`)
        .then(res => res.json())
        .then(data => setOrders(data));

      setSelectedStatus({});
      setPendingOrder(null);

    } catch (err) {
      console.log("Update error:", err);
    }
  };

  const [showPackedPopup, setShowPackedPopup] = useState(false);
const [dispatchData, setDispatchData] = useState({
  packedBy: "",
  verifiedBy: "",
  packageWeight: "",
  noOfPackages: "",
  deliveryRemark: ""
});

const [showShippedPopup,setShowShippedPopup] = useState(false);

const [shipmentData,setShipmentData] = useState({
  courierPartner:"",
  trackingNumber:"",
  pickupDate:"",
  expectedDeliveryDate:""
});

const openPackedPopup = async (orderId) => {
  setPendingOrder({ orderId });

  try {
    const res = await fetch(
      `https://api.mahayashada.org/api/orders/admin/dispatch/${orderId}`
    );

    const data = await res.json();

    setDispatchData({
      packedBy: data.packed_by || "",
      verifiedBy: data.verified_by || "",
      packageWeight: data.package_weight || "",
      noOfPackages: data.no_of_packages || "",
      deliveryRemark: data.delivery_remark || ""
    });

  } catch (err) {
    console.log("Fetch dispatch error:", err);
  }

  setShowPackedPopup(true);
};

  const openShippedPopup = async(orderId)=>{

  setPendingOrder({ orderId });

  const res = await fetch(
    `https://api.mahayashada.org/api/orders/admin/shipment/${orderId}`
  );

  const data = await res.json();

  setShipmentData({
    courierPartner:data.courier_partner || "",
    trackingNumber:data.tracking_number || "",
    pickupDate:data.pickup_date || "",
    expectedDeliveryDate:data.expected_delivery_date || ""
  });

  setShowShippedPopup(true);
};


  return (
    <div className={styles.wrapper}>

      {/* ===== TITLE ===== */}
      <div className={styles.titleRow}>
        <h2 className={styles.title}>
          All Orders of User ID: {userId}
        </h2>

        <span
          className={styles.backArrow}
          onClick={() => navigate(-1)}
        >
          ←
        </span>

        <button
          className={styles.backBtn}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>User ID</th>
              <th>Order ID</th>
              <th>Products</th>
              <th>Total</th>
              <th>Status</th>
              <th>Change</th>
              <th>Save</th>
              <th>Details</th>
              <th>Tracking</th> 
            </tr>
          </thead>

          <tbody>
            {orders.length > 0 ? (
            orders.map((order, index) => {

const packedLabel =
  selectedStatus[order.order_id] ||
  (!order.packed_complete
    ? (
        order.no_of_packages
          ? `Packages ${order.no_of_packages}`
          : order.package_weight
          ? `Weight ${order.package_weight}`
          : order.verified_by
          ? `Verified By ${order.verified_by}`
          : order.packed_by
          ? `Packed By ${order.packed_by}`
          : "PACKED"
      )
    : "PACKED");

    const shippedLabel =
  !order.shipped_complete
    ? (
        order.expected_delivery_date
          ? `Expected ${order.expected_delivery_date}`
          : order.pickup_date
          ? `Pickup ${order.pickup_date}`
          : order.tracking_number
          ? `Tracking ${order.tracking_number}`
          : order.courier_partner
          ? `Courier ${order.courier_partner}`
          : "SHIPPED"
      )
    : "SHIPPED";

const flow = ["PLACED", "PACKED", "SHIPPED", "DELIVERED"];

const currentStatus = selectedStatus[order.order_id] || order.order_status;
const currentIndex = flow.indexOf(currentStatus);
const isLocked = false;

return (
                <tr key={index}>

                  {/* INVOICE */}
                  <td data-label="Invoice">
                    <span
                      className={styles.invoiceLink}
                      onClick={() =>
                        navigate(`/admin-invoice/${order.order_id}`)
                      }
                    >
                      {order.invoice_no}
                    </span>
                  </td>

                  {/* USER ID */}
                  <td data-label="User ID">
                    {order.user_id}
                  </td>

                  {/* ORDER ID */}
                  <td data-label="Order ID">
                    {order.order_id}
                  </td>

                  {/* PRODUCTS */}
                  <td
                    data-label="Products"
                    style={{ whiteSpace: "pre-line" }}
                  >
                    <div style={{whiteSpace:"pre-line"}}>
  {formatProducts(order.products)}
</div>

                  </td>

                  {/* TOTAL */}
                  <td data-label="Total">
                    ₹{order.final_amount}
                  </td>

                  {/* STATUS */}
                  <td data-label="Status">
  {order.dynamic_status}
</td>

                  {/* CHANGE */}
                  <td data-label="Change">
                   <select
  className={styles.statusSelect}
  disabled={false}
 value={
  selectedStatus[order.order_id]
    ? selectedStatus[order.order_id]
   : currentStatus === "PACKED" && !order.packed_complete
? packedLabel
: currentStatus === "SHIPPED" && !order.shipped_complete
? shippedLabel
: currentStatus
}
  onChange={(e) => {

let value = e.target.value;

// convert back to PACKED
if (
  value.includes("Packed By") ||
  value.includes("Verified By") ||
  value.includes("Weight") ||
  value.includes("Packages")
) {
  value = "PACKED";
}

if (
  value.includes("Courier") ||
  value.includes("Tracking") ||
  value.includes("Pickup") ||
  value.includes("Expected")
) {
  value = "SHIPPED";
}

const newIndex = flow.indexOf(value);

if (newIndex !== -1 && newIndex < currentIndex) {
  alert("Cannot go backward");
  return;
}

if (
  currentStatus === "PACKED" &&
  !order.packed_complete &&
  value !== "PACKED"
) {
  alert("Complete packed details first");
  return;
}

setSelectedStatus({
  ...selectedStatus,
  [order.order_id]: value
});

// open popup
if (value === "PACKED" && !order.packed_complete) {
  openPackedPopup(order.order_id);
}

if (value === "SHIPPED" && !order.shipped_complete) {

  if (!order.packed_complete) {
    alert("Complete packed details first");
    return;
  }

  openShippedPopup(order.order_id);
}

}}

>

{currentStatus === "PACKED" && !order.packed_complete && (
  <option value={packedLabel}>
    {packedLabel}
  </option>
)}

{currentStatus === "SHIPPED" && !order.shipped_complete && (
  <option value={shippedLabel}>
    {shippedLabel}
  </option>
)}

{/* FLOW */}
{flow.map((status, index) => (

<option
  key={status}
  value={status}
  disabled={

    status === "PLACED" ||

    (status === "PACKED" && order.packed_complete) ||

    (status === "SHIPPED" &&
     (order.shipped_complete &&
      order.order_status === "SHIPPED")) ||

    (status === "DELIVERED" &&
     (!order.shipped_complete ||
      order.order_status === "DELIVERED")) ||

    index < currentIndex ||

    (index > currentIndex + 1) ||

    (currentStatus === "PACKED" &&
     !order.packed_complete &&
     status !== "PACKED")

  }
>
  {status}
</option>

))}

{/* AFTER DELIVERED OPTIONS */}
<option
  value="DELIVERY_FAILED"
  disabled={currentStatus !== "DELIVERED"}
>
  DELIVERY FAILED
</option>

<option
  value="RETURNED"
  disabled={currentStatus !== "DELIVERED"}
>
  RETURNED
</option>

<option
  value="CANCELLED"
  disabled={currentStatus !== "PLACED"}
>
  CANCELLED
</option>

</select>
                  </td>

                  {/* SAVE */}
                  <td data-label="Save">
                    <button
                      className={styles.saveBtn}
                      disabled={
                        !selectedStatus[order.order_id] ||
                       selectedStatus[order.order_id] === order.order_status
                      }
                     onClick={() => {

let finalStatus = order.order_status;

if (
  selectedStatus[order.order_id] === "PACKED" ||
  selectedStatus[order.order_id]?.includes("Packed By") ||
  selectedStatus[order.order_id]?.includes("Verified By") ||
  selectedStatus[order.order_id]?.includes("Weight") ||
  selectedStatus[order.order_id]?.includes("Packages")
) {
  finalStatus = "PACKED";
}

else if (
  selectedStatus[order.order_id] === "SHIPPED" ||
  selectedStatus[order.order_id]?.includes("Courier") ||
  selectedStatus[order.order_id]?.includes("Tracking") ||
  selectedStatus[order.order_id]?.includes("Pickup") ||
  selectedStatus[order.order_id]?.includes("Expected")
) {
  finalStatus = "SHIPPED";
}

else if (selectedStatus[order.order_id] === "DELIVERED") {
  finalStatus = "DELIVERED";
}

setPendingOrder({
  id: order.order_id,
  status: finalStatus
});

setShowConfirm(true);

}}
                    >
                      Save
                    </button>
                  </td>

                  {/* DETAILS */}
                  <td data-label="Details">
                    <button
                      className={styles.detailsBtn}
                      onClick={() =>
                        navigate(`/order-details/${order.order_id}`)
                      }
                    >
                      View Details
                    </button>
                  </td>
<td data-label="Tracking">
  <button
    className={styles.detailsBtn}
    onClick={() =>
      navigate(`/order-tracking/${order.order_id}`)
    }
  >
    Tracking
  </button>
</td>
                </tr>
             );
})
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: "center" }}>
                  No orders found
                </td>

                
              </tr>
            )}
          </tbody>
        </table>
        

        {/* ===== CONFIRM BOX ===== */}
        {showConfirm && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmBox}>
              <p>Are you sure you want to update order status?</p>

              <div className={styles.confirmButtons}>
                <button
                  className={styles.confirmYes}
                  onClick={() => {
                    updateStatus(pendingOrder.id, pendingOrder.status);
                    setShowConfirm(false);
                  }}
                >
                  Yes
                </button>

                <button
                  className={styles.confirmNo}
                  onClick={() => {
                    setShowConfirm(false);
                    setPendingOrder(null);
                  }}
                >
                  No
                </button>
              </div>
            </div>
          </div>
        )}

      </div>


      {showPackedPopup && (
  <div className={styles.confirmOverlay}>
    <div className={styles.confirmBox}>

      <h3>Dispatch Information</h3>

     <input
  placeholder="Packed By"
  value={dispatchData.packedBy}
  disabled={!!dispatchData.packedBy}
  onChange={(e)=>setDispatchData({...dispatchData, packedBy:e.target.value})}
/>

<input
  placeholder="Verified By"
  value={dispatchData.verifiedBy}
  disabled={!!dispatchData.verifiedBy}
  onChange={(e)=>setDispatchData({...dispatchData, verifiedBy:e.target.value})}
/>

<input
  placeholder="Package Weight"
  value={dispatchData.packageWeight}
  disabled={!!dispatchData.packageWeight}
  onChange={(e)=>setDispatchData({...dispatchData, packageWeight:e.target.value})}
/>
      <input
        placeholder="No of Packages"
        value={dispatchData.noOfPackages}
        onChange={(e)=>setDispatchData({...dispatchData, noOfPackages:e.target.value})}
      />

      <textarea
        placeholder="Delivery Remark"
        value={dispatchData.deliveryRemark}
        onChange={(e)=>setDispatchData({...dispatchData, deliveryRemark:e.target.value})}
      />

      <div className={styles.confirmButtons}>

        <button
          className={styles.confirmYes}
          onClick={async () => {

            await fetch("https://api.mahayashada.org/api/orders/admin/save-dispatch", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: pendingOrder.orderId,
                ...dispatchData
              })
            });

          setSelectedStatus(prev => ({
  ...prev,
  [pendingOrder.orderId]: "PACKED"
}));

            setShowPackedPopup(false);
            setDispatchData({
              packedBy:"",
              verifiedBy:"",
              packageWeight:"",
              noOfPackages:"",
              deliveryRemark:""
            });

          }}

          
        >
          Save
        </button>

        <button
          className={styles.confirmNo}
          onClick={()=>setShowPackedPopup(false)}
        >
          Cancel
        </button>

      </div>

    </div>
  </div>
)}

{showShippedPopup && (
<div className={styles.confirmOverlay}>
<div className={styles.confirmBox}>

<h3>Shipment Information</h3>

<input
placeholder="Courier Partner"
value={shipmentData.courierPartner}
onChange={(e)=>setShipmentData({...shipmentData,courierPartner:e.target.value})}
/>

<input
placeholder="Tracking Number"
value={shipmentData.trackingNumber}
onChange={(e)=>setShipmentData({...shipmentData,trackingNumber:e.target.value})}
/>

<input
type="date"
value={shipmentData.pickupDate}
onChange={(e)=>setShipmentData({...shipmentData,pickupDate:e.target.value})}
/>

<input
type="date"
value={shipmentData.expectedDeliveryDate}
onChange={(e)=>setShipmentData({...shipmentData,expectedDeliveryDate:e.target.value})}
/>

<div className={styles.confirmButtons}>

<button
className={styles.confirmYes}
onClick={async()=>{

await fetch(
"https://api.mahayashada.org/api/orders/admin/save-shipment",
{
method:"POST",
headers:{ "Content-Type":"application/json" },
body:JSON.stringify({
orderId:pendingOrder.orderId,
...shipmentData
})
}
);

setSelectedStatus(prev => ({
...prev,
[pendingOrder.orderId]: "SHIPPED"
}));

setShowShippedPopup(false);

}}
>
Save
</button>

<button
className={styles.confirmNo}
onClick={()=>setShowShippedPopup(false)}
>
Cancel
</button>

</div>

</div>
</div>
)}
    </div>
  );

  
};

export default AdminUserOrders;