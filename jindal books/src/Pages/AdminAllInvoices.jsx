import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/AdminOrders.module.css";

const AdminAllInvoices = () => {

const [invoices,setInvoices] = useState([]);
const [searchTerm,setSearchTerm] = useState("");
const [fromDate,setFromDate] = useState("");
const [toDate,setToDate] = useState("");
const navigate = useNavigate();

useEffect(()=>{

fetch("https://api.mahayashada.org/api/orders/admin/all-invoices")
.then(res=>res.json())
.then(data=>setInvoices(data));

},[]);


const filteredInvoices = invoices.filter((inv)=>{

const term = searchTerm.trim().toLowerCase();

/* Detect if numeric search */
const isNumberSearch = /^[0-9]+$/.test(term);

let matchesSearch;

if(isNumberSearch){

/* Invoice starts with */
matchesSearch =
inv.invoice_no?.toString().startsWith(term) ||
inv.user_id?.toString().startsWith(term);

}else{

/* Username starts with */
matchesSearch =
inv.customer_name?.toLowerCase().startsWith(term);

}

const cleanDate = inv.order_date.trim();

const [day, month, year] = cleanDate.split("-");

const orderDate = new Date(`${year}-${month}-${day}`);

let matchesDate = true;

if(fromDate && !toDate){

const selected = new Date(fromDate);

matchesDate =
orderDate.getFullYear() === selected.getFullYear() &&
orderDate.getMonth() === selected.getMonth() &&
orderDate.getDate() === selected.getDate();

}

else if(fromDate && toDate){

const start = new Date(fromDate);
const end = new Date(toDate);

matchesDate = orderDate >= start && orderDate <= end;

}

return matchesSearch && matchesDate;

});

const totalDeliveredAmount = filteredInvoices.reduce(
(sum,inv)=> sum + Number(inv.final_amount),
0
);

const formatIndianDate = (dateStr) => {

const [day, month, year] = dateStr.split("-");

return `${day}/${month}/${year.slice(2)}`;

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
<h2 className={styles.title}>All Invoices</h2>
</div>
<div style={{
display:"flex",
justifyContent:"center",
marginBottom:"20px"
}}>

<div className={styles.invoiceSummaryBox}>

<h3>Total Delivered Sales</h3>

<p>₹ {totalDeliveredAmount}</p>

</div>

<div className={styles.filterSection}>

<input
type="text"
placeholder="Search by name, invoice, user id..."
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
<th>User ID</th>
<th>Invoice</th>
<th>User Name</th>
<th>Amount</th>
<th>Date</th>
<th>View Invoice</th>

</tr>

</thead>

<tbody>

{filteredInvoices.map((inv,index)=>(

<tr key={index}>

<td data-label="User ID">
{inv.user_id}
</td>

<td data-label="Invoice">
{inv.invoice_no}
</td>

<td
data-label="User Name"
className={styles.userNameLink}
onClick={()=>navigate(`/admin-user-orders/${inv.user_id}`)}
>
{inv.customer_name}
</td>


<td data-label="Amount">
₹{inv.final_amount}
</td>

<td data-label="Date">
{formatIndianDate(inv.order_date)}
</td>

<td data-label="Details">

<button
className={styles.detailsBtn}
onClick={()=>navigate(`/admin-invoice/${inv.order_id}`)}
>
View Invoice
</button>

</td>

</tr>

))}

</tbody>

</table>

</div>

</div>

)

}

export default AdminAllInvoices;