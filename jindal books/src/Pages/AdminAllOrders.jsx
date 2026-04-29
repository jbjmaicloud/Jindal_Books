import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminOrders.module.css";

const AdminAllOrders = () => {

  const [orders,setOrders] = useState([]);
  const [confirmBox,setConfirmBox] = useState(false);
const [pendingOrder,setPendingOrder] = useState(null);
  const [selectedStatus,setSelectedStatus] = useState({});
  const [searchTerm,setSearchTerm] = useState("");
const [fromDate,setFromDate] = useState("");
const [toDate,setToDate] = useState("");
  const navigate = useNavigate();
  const [dispatchOriginal, setDispatchOriginal] = useState({});


  useEffect(()=>{

    fetch("https://api.mahayashada.org/api/orders/admin/all-orders")
      .then(res=>res.json())
      .then(data=>setOrders(data))

  },[]);

  const updateStatus = async(orderId,status)=>{

    const res = await fetch(
      `https://api.mahayashada.org/api/orders/admin/update-status/${orderId}`,
      {
        method:"PUT",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({status})
      }
    );

    if(res.ok){

      fetch("https://api.mahayashada.org/api/orders/admin/all-orders")
      .then(res=>res.json())
   .then(data=>{
  if(Array.isArray(data)){
    setOrders(data);
  } else {
    console.log("API ERROR:", data);
    setOrders([]);
  }
})

      setSelectedStatus({});
    }

  };
const filteredOrders = orders.filter((order) => {

  const term = searchTerm.trim().toLowerCase();

  let matchesSearch = true;

  if(term){
    matchesSearch = 
      order.order_id?.toString().includes(term) ||
      order.user_id?.toString().includes(term) ||
      order.customer_name?.toLowerCase().includes(term) ||
      (order.products || "").toLowerCase().includes(term)||
      order.order_status?.toLowerCase().includes(term);
  }

  /* DATE FILTER (CLEAN) */
  if (!order.order_date) return false;

const [day, month, year] = order.order_date.split("-");
  const placedDateObj = new Date(`${year}-${month}-${day}T00:00:00`);

  const start = fromDate ? new Date(fromDate) : null;
  const end = toDate ? new Date(toDate) : null;

  let matchesDate = true;

  if(start && end){
    matchesDate = placedDateObj >= start && placedDateObj <= end;
  }
  else if(start){
    matchesDate =
      placedDateObj.getFullYear() === start.getFullYear() &&
      placedDateObj.getMonth() === start.getMonth() &&
      placedDateObj.getDate() === start.getDate();
  }

  return matchesSearch && matchesDate;

});




const formatProducts = (products) => {
  if (!products) return "";

  return products.split("||").slice(0, 2).map((p, i) => {
    const words = p.trim().split(" ").slice(0, 3).join(" ");
    return `${i + 1}. ${words}...`;
  }).join("\n");
};

const [showPackedPopup, setShowPackedPopup] = useState(false);
const [dispatchData, setDispatchData] = useState({
  packedBy: "",
  verifiedBy: "",
  packageWeight: "",
  noOfPackages: "",
  deliveryRemark: ""
});


const [showShippedPopup, setShowShippedPopup] = useState(false);
const [shipmentOriginal, setShipmentOriginal] = useState({});
const [shipmentData, setShipmentData] = useState({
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

    setDispatchOriginal(data); // ✅ ADD THIS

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

  // ✅ store original values
  setShipmentOriginal(data);

  setShipmentData({
    courierPartner:data.courier_partner || "",
    trackingNumber:data.tracking_number || "",
    pickupDate:data.pickup_date || "",
    expectedDeliveryDate:data.expected_delivery_date || ""
  });

  setShowShippedPopup(true);
};

  return(

<div className={styles.wrapper}>
 <div className={styles.titleRow}>
      
      <span
      className={styles.backArrow}
      onClick={()=>navigate(-1)}
      >
      ←
      </span>
      <button
      className={styles.backBtn}
      onClick={()=>navigate(-1)}
      >
      Back
      </button>
      <h2 className={styles.title}>All Orders</h2>
      </div>

<div style={{
display:"flex",
justifyContent:"center",
marginBottom:"20px"
}}>

<div className={styles.filterSection}>

<input
type="text"
placeholder="Search Order ID, User, Product, Status..."
value={searchTerm}
onChange={(e)=>setSearchTerm(e.target.value)}
className={styles.searchInput}
/>

<div className={styles.dateWrapper}>

<input
type="date"
value={fromDate}
onChange={(e)=>setFromDate(e.target.value)}
className={styles.dateInput}
/>

<input
type="date"
value={toDate}
onChange={(e)=>setToDate(e.target.value)}
className={styles.dateInput}
/>

</div>

</div>

</div>
<div className={styles.tableContainer}>

<table className={styles.table}>

<thead>

<tr>
  <th>Order ID</th>
<th>User ID</th>
<th>User</th>
<th>Product</th>
<th>Placed Date</th>
<th>Delivered Date</th>
<th>Total</th>
<th>Status</th>
<th>Change</th>
<th>Save</th>
<th>Invoice</th>
<th>Details</th>
 <th>Tracking</th> 
</tr>

</thead>

<tbody>

{filteredOrders.map((order,index)=>{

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

  const shippedLabel = !order.shipped_complete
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
<td data-label="Order ID">{order.order_id}</td>
<td data-label="User ID">{order.user_id}</td>
<td data-label="User">{order.customer_name}</td>
<td data-label="Product" className={styles.productCell}>

  <div style={{whiteSpace:"pre-line"}}>
    {formatProducts(order.products)}
  </div>


</td>
<td data-label="Placed Date">
{order.order_date}
</td>
<td data-label="Delivered Date">
{order.delivered_date || "-"}
</td>
<td data-label="Total">₹{order.final_amount}</td>
<td data-label="Status">
  {order.order_status}
</td>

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

  // 🔥 convert back to PACKED
if (value.includes("Packed By") ||
    value.includes("Verified By") ||
    value.includes("Weight") ||
    value.includes("Packages")) {

  value = selectedStatus[order.order_id] || value;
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


  // ✅ ONLY open when user SELECTS PACKED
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
   (order.shipped_complete && order.order_status === "SHIPPED")) ||

  (status === "DELIVERED" &&
   (!order.shipped_complete || order.order_status === "DELIVERED")) ||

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
  disabled={currentStatus !== "DELIVERED"}
>
  CANCELLED
</option>

</select>

</td>

<td data-label="Save">

<button
className={styles.saveBtn}
disabled={
!selectedStatus[order.order_id]
}
onClick={()=>{

let finalStatus = order.order_status;

// any PACKED step should update status to PACKED
if (
  selectedStatus[order.order_id] === "PACKED" ||
  selectedStatus[order.order_id]?.includes("Packed By") ||
  selectedStatus[order.order_id]?.includes("Verified By") ||
  selectedStatus[order.order_id]?.includes("Weight") ||
  selectedStatus[order.order_id]?.includes("Packages")
) {
  finalStatus = "PACKED";
}

// SHIPPED step

// SHIPPED step (partial OR final)
else if (
  selectedStatus[order.order_id] === "SHIPPED" ||
  selectedStatus[order.order_id]?.includes("Courier") ||
  selectedStatus[order.order_id]?.includes("Tracking") ||
  selectedStatus[order.order_id]?.includes("Pickup") ||
  selectedStatus[order.order_id]?.includes("Expected")
) {
  finalStatus = "SHIPPED";
}

// DELIVERED step
else if (selectedStatus[order.order_id] === "DELIVERED") {
  finalStatus = "DELIVERED";
}

setPendingOrder({
  orderId:order.order_id,
  status:finalStatus
});

setConfirmBox(true);

}}
>

Save

</button>

</td>

<td data-label="Details">

<button
className={styles.detailsBtn}
onClick={()=>navigate(`/admin-invoice/${order.order_id }`)}
>

View Invoice

</button>



</td>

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
})}

</tbody>

</table>
{confirmBox && (

<div className={styles.confirmOverlay}>

<div className={styles.confirmBox}>

<p>Are you sure you want to change the order status?</p>

<div className={styles.confirmButtons}>

<button
className={styles.confirmYes}
onClick={()=>{
updateStatus(
pendingOrder.orderId,
pendingOrder.status
);
setConfirmBox(false);
}}
>
Yes
</button>

<button
className={styles.confirmNo}
onClick={()=>setConfirmBox(false)}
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
 disabled={dispatchOriginal?.packed_by}
  onChange={(e)=>setDispatchData({...dispatchData, packedBy:e.target.value})}
/>

<input
  placeholder="Verified By"
  value={dispatchData.verifiedBy}
 disabled={dispatchOriginal?.verified_by}
  onChange={(e)=>setDispatchData({...dispatchData, verifiedBy:e.target.value})}
/>

<input
  placeholder="Package Weight"
  value={dispatchData.packageWeight}
disabled={dispatchOriginal?.package_weight}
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

  // ✅ ONLY activate Save button (NO status update)
const mergedDispatch = {
  packedBy:
    dispatchData.packedBy || dispatchOriginal.packed_by,

  verifiedBy:
    dispatchData.verifiedBy || dispatchOriginal.verified_by,

  packageWeight:
    dispatchData.packageWeight || dispatchOriginal.package_weight,

  noOfPackages:
    dispatchData.noOfPackages || dispatchOriginal.no_of_packages
};

let latestPackedLabel = null;

// ✅ if ALL fields filled → final PACKED
if (
  mergedDispatch.packedBy &&
  mergedDispatch.verifiedBy &&
  mergedDispatch.packageWeight &&
  mergedDispatch.noOfPackages
) {

  latestPackedLabel = "PACKED";

}

// partial steps (correct sequence)

// FINAL step → PACKED
if (
  mergedDispatch.packedBy &&
  mergedDispatch.verifiedBy &&
  mergedDispatch.packageWeight &&
  mergedDispatch.noOfPackages
) {

  latestPackedLabel = "PACKED";

}

// step 3
else if (
  mergedDispatch.packedBy &&
  mergedDispatch.verifiedBy &&
  mergedDispatch.packageWeight
) {

  latestPackedLabel = `Weight ${mergedDispatch.packageWeight}`;

}

// step 2
else if (
  mergedDispatch.packedBy &&
  mergedDispatch.verifiedBy
) {

  latestPackedLabel = `Verified By ${mergedDispatch.verifiedBy}`;

}

// step 1
else if (mergedDispatch.packedBy) {

  latestPackedLabel = `Packed By ${mergedDispatch.packedBy}`;

}
if (!latestPackedLabel) {
  alert("Please fill at least one field");
  return;
}

setSelectedStatus(prev => ({
  ...prev,
  [pendingOrder.orderId]: latestPackedLabel
}));

// update original cache
setDispatchOriginal({
  packed_by: mergedDispatch.packedBy,
  verified_by: mergedDispatch.verifiedBy,
  package_weight: mergedDispatch.packageWeight,
  no_of_packages: mergedDispatch.noOfPackages
});

if (!latestPackedLabel) {
  alert("Please fill at least one field");
  return;
}

setSelectedStatus(prev => ({
  ...prev,
  [pendingOrder.orderId]: latestPackedLabel
}));
  
  // ✅ refresh data (for label update)
await fetch("https://api.mahayashada.org/api/orders/admin/all-orders")
  .then(res => res.json())
  .then(data => {

    setOrders(data);

    // keep latest popup label visible in Change column
    setSelectedStatus(prev => ({
      ...prev,
      [pendingOrder.orderId]: latestPackedLabel
    }));

  });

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
disabled={shipmentOriginal?.courier_partner}
onChange={(e)=>setShipmentData({
...shipmentData,
courierPartner:e.target.value
})}
/>

<input
placeholder="Tracking Number"
value={shipmentData.trackingNumber}
disabled={shipmentOriginal?.tracking_number}
onChange={(e)=>setShipmentData({
...shipmentData,
trackingNumber:e.target.value
})}
/>

<input
type="date"
value={shipmentData.pickupDate}
disabled={shipmentOriginal?.pickup_date}
onChange={(e)=>setShipmentData({
...shipmentData,
pickupDate:e.target.value
})}
/>

<input
type="date"
value={shipmentData.expectedDeliveryDate}
disabled={shipmentOriginal?.expected_delivery_date}
onChange={(e)=>setShipmentData({
...shipmentData,
expectedDeliveryDate:e.target.value
})}
/>

<div className={styles.confirmButtons}>

<button
className={styles.confirmYes}
onClick={async()=>{

await fetch(
"https://api.mahayashada.org/api/orders/admin/save-shipment",
{
method:"POST",
headers:{ "Content-Type":"application/json"},
body:JSON.stringify({
orderId:pendingOrder.orderId,
...shipmentData
})
});
// merge old + new shipment values
const mergedShipment = {
  courierPartner:
    shipmentData.courierPartner || shipmentOriginal.courier_partner,

  trackingNumber:
    shipmentData.trackingNumber || shipmentOriginal.tracking_number,

  pickupDate:
    shipmentData.pickupDate || shipmentOriginal.pickup_date,

  expectedDeliveryDate:
    shipmentData.expectedDeliveryDate ||
    shipmentOriginal.expected_delivery_date
};


let latestLabel = null;

// अगर last field (expected date) fill हो गया
if (mergedShipment.expectedDeliveryDate) {

  latestLabel = "SHIPPED"; // 🔥 final stage

} else if (mergedShipment.pickupDate) {

  latestLabel = `Pickup ${mergedShipment.pickupDate}`;

} else if (mergedShipment.trackingNumber) {

  latestLabel = `Tracking ${mergedShipment.trackingNumber}`;

} else if (mergedShipment.courierPartner) {

  latestLabel = `Courier ${mergedShipment.courierPartner}`;

}

if (!latestLabel) {
  alert("Please fill at least one shipment field");
  return;
}


setSelectedStatus(prev => ({
  ...prev,
  [pendingOrder.orderId]: latestLabel
}));

setShipmentOriginal({
  courier_partner: mergedShipment.courierPartner,
  tracking_number: mergedShipment.trackingNumber,
  pickup_date: mergedShipment.pickupDate,
  expected_delivery_date: mergedShipment.expectedDeliveryDate
});


await fetch("https://api.mahayashada.org/api/orders/admin/all-orders")

  .then(res => res.json())
  .then(data => setOrders(data));
  setShipmentData({
  courierPartner:"",
  trackingNumber:"",
  pickupDate:"",
  expectedDeliveryDate:""
});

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

  )

}

export default AdminAllOrders;