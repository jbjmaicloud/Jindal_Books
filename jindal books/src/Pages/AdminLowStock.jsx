import { useEffect, useState } from "react";
import styles from "../Styles/AdminLowStock.module.css";
import { useNavigate } from "react-router-dom";


const AdminLowStock = () => {

  const [confirmBox,setConfirmBox] = useState(false);
const [selectedProduct,setSelectedProduct] = useState(null);
const [search,setSearch] = useState("");
  const [products,setProducts] = useState([]);
  const navigate = useNavigate();
  

useEffect(()=>{

let url = `https://api.mahayashada.org/api/orders/admin/low-stock?search=${search}`;

fetch(url)
.then(res=>res.json())
.then(data=>setProducts(data || []))
.catch(err=>console.log("Low stock fetch error:",err));

},[search]);


 const updateQuantity = (id, quantity, product_type) => {

fetch("https://api.mahayashada.org/api/books/update-quantity", {
method:"PUT",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
id,
quantity,
product_type
})
})
.then(res=>res.json())
.then(()=>{

alert("Quantity Updated Successfully");

/* remove row ONLY if quantity becomes greater than 5 */
if(quantity > 5){

setProducts(prev =>
prev.filter(product => product.id !== id)
);

}

/* notify dashboard to refresh */
window.dispatchEvent(new Event("stockUpdated"));

})
.catch(err=>console.log("Update error:",err));

};


  return (

    <div className={styles.pageWrapper}>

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
<h2 className={styles.pageTitle}>
⚠ Low Stock Alert ({products.length})
</h2>
</div>


      <div className={styles.searchWrapper}>

<div className={styles.searchBar}>
<input
type="text"
placeholder="Search product, category, type..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
/>
</div>

</div>

<div className={styles.stockContainer}>

<table className={styles.lowStockTable}>

          <thead>
            <tr>
              <th>Sr.</th>
              <th>Product Name</th>
              <th>Main Category</th>
              <th>Sub Category</th>
              <th>Quantity</th>
              <th>Update</th>
            </tr>
          </thead>

          <tbody>

            {products.map((p,index)=>(

             <tr key={p.id}>

<td data-label="Sr."> {index+1} </td>

<td data-label="Product Name">
{p.name}
</td>

<td data-label="Main Category">
{p.main_category}
</td>

<td data-label="Sub Category">
{p.sub_category}
</td>
                <td data-label="Quantity">

<input
type="number"
value={p.quantity === 0 ? "" : p.quantity}
placeholder="0"
onChange={(e)=>{
const updated=[...products];
updated[index].quantity = Number(e.target.value);
setProducts(updated);
}}
                  />

                </td>

              <td data-label="Update">

<button
onClick={()=>{
setSelectedProduct(p);
setConfirmBox(true);
}}
>
Save
</button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>


{confirmBox && (

<div className={styles.confirmOverlay}>

<div className={styles.confirmBox}>

<p>Are you sure you want to update this quantity?</p>

<div className={styles.confirmButtons}>

<button
className={styles.confirmYes}
onClick={()=>{
updateQuantity(
selectedProduct.id,
selectedProduct.quantity,
selectedProduct.product_type
);
setConfirmBox(false);
setSelectedProduct(null);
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

    </div>

  )

}

export default AdminLowStock