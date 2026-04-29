import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/UserOrdersTable.module.css";

export default function UserOrdersTable(){

const [orders,setOrders] = useState([]);
const navigate = useNavigate();
const userId = localStorage.getItem("userId");

useEffect(()=>{

if(!userId) return;

fetch(`https://api.mahayashada.org/api/orders/user-summary/${userId}`)
.then(res=>res.json())
.then(data=>{
console.log("Orders:",data);
setOrders(data);
})
.catch(err=>console.log("Fetch error:",err));

},[userId]);

return(

<div className={styles.wrapper}>

{/* ===== TITLE + BACK ===== */}

<div className={styles.titleRow}>

<div className={styles.leftControls}>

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

</div>

<h2 className={styles.title}>My Orders</h2>

</div>


{/* ===== ORDERS TABLE ===== */}

<table className={styles.table}>

<thead>

<tr>
<th>Order ID</th>
<th>Name</th>
<th>Mobile</th>
<th>Product</th>
<th>Total Items</th>
<th>View</th>
<th>Invoice</th>
<th>Tracking</th>
</tr>

</thead>

<tbody>

{orders.map(o => (

<tr key={o.order_id}>

<td data-label="Order ID">
{o.order_id}
</td>

<td data-label="Name">
{o.customer_name}
</td>

<td data-label="Mobile">
{o.customer_phone}
</td>

<td data-label="Product">

{o.products
? o.products.split("||").map((p,i)=>{

const shortName =
p.split(" ").slice(0,3).join(" ") + "...";

return(
<div key={i}>
{shortName}
</div>
)

})
: "-"}

</td>

<td data-label="Total Items">
{o.total_items}
</td>

<td data-label="View">

<button
className={styles.viewBtn}
onClick={()=>navigate(`/order-details/${o.order_id}`)}
>
View Details
</button>

</td>

<td data-label="Invoice">

<button
className={styles.viewBtn}
onClick={()=>navigate(`/invoice/${o.order_id}`)}
>
Invoice
</button>

</td>

<td data-label="Tracking">

<button
className={styles.viewBtn}
onClick={()=>navigate(`/order-tracking/${o.order_id}`)}
>
Tracking
</button>

</td>

</tr>

))}

</tbody>

</table>

</div>

)

}