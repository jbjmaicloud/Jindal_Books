import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Styles/Checkout.module.css";

const Checkout = () => {

  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");

  const [cartItems,setCartItems] = useState([]);
  const [address,setAddress] = useState(null);
  const [loading,setLoading] = useState(true);
const [successMsg,setSuccessMsg]=useState(false);
  const [deliveryCharge,setDeliveryCharge] = useState(0);

  const [editMode,setEditMode] = useState(false);
const [showConfirm,setShowConfirm] = useState(false);
  const [newAddress,setNewAddress] = useState("");
const [countries,setCountries]=useState([]);
const [states,setStates]=useState([]);
const [cities,setCities]=useState([]);
  const [country,setCountry] = useState("");
  const [state,setState] = useState("");
  const [city,setCity] = useState("");
  const [pincode,setPincode] = useState("");
const [pincodes,setPincodes] = useState([]);

 const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};


useEffect(() => {

  if (!userId) {
    navigate("/user-login");
    return;
  }

  const buyNowMode = sessionStorage.getItem("buyNowMode");

  const loadCheckout = async () => {

    try {

      const res = await fetch(
        `https://api.mahayashada.org/api/checkout/${userId}`
      );

      const data = await res.json();

      setAddress(data.defaultAddress || null);

      setDeliveryCharge(Number(data.deliveryCharge) || 0);

      // ✅ DIRECT BUY FLOW (without cart)
     if (buyNowMode) {

  // Buy Now mode → already added to cart
  setCartItems(data.cartItems || []);

}

      else {

        // ✅ NORMAL CART FLOW
        setCartItems(data.cartItems || []);

      }

      setLoading(false);

    } catch (err) {

      console.log(err);
      setLoading(false);

    }

  };

  loadCheckout();

}, [userId, navigate]);


 const itemsTotal = cartItems.reduce(
  (sum,item)=> sum + Number(item.total_price || 0),
  0
);

  const totalAmount = Number(itemsTotal) + Number(deliveryCharge);


  
useEffect(()=>{

fetch("https://api.mahayashada.org/api/checkout/countries")
.then(res=>res.json())
.then(data=>setCountries(data));

},[]);

useEffect(()=>{

if(country){

fetch(`https://api.mahayashada.org/api/checkout/states/${country}`)
.then(res=>res.json())
.then(data=>setStates(data));

}

},[country]);

useEffect(()=>{

if(state){

fetch(`https://api.mahayashada.org/api/checkout/cities/${state}`)
.then(res=>res.json())
.then(data=>setCities(data));

}

},[state]);


useEffect(()=>{

if(address){

setNewAddress(address.address || "");
setCountry(address.country || "");
setState(address.state || "");
setCity(address.city || "");
setPincode(address.pincode || "");

}

},[address]);

  if(loading)
    return <div className={styles.loading}>Loading...</div>

  if(!cartItems.length)
    return <div className={styles.empty}>Cart empty</div>



  return (
  <>

{showConfirm && (

<div className={styles.modalOverlay}>

<div className={styles.modalBox}>

<h3>Confirm Address Save</h3>

<p>
Do you want to save this address?
</p>

<div className={styles.modalBtns}>

<button
className={styles.yesBtn}
onClick={async()=>{

try{

const res = await fetch(
`https://api.mahayashada.org/api/checkout/update-address/${userId}`,
{
method:"PUT",
headers:{ "Content-Type":"application/json" },
body:JSON.stringify({
address:newAddress,
country,
state,
city,
pincode
})
}
);

if(res.ok){

const updatedAddress={
...address,
address:newAddress,
country,
state,
city,
pincode
};

setAddress(updatedAddress);

setEditMode(false);
setShowConfirm(false);

setSuccessMsg(true);

setTimeout(()=>{
setSuccessMsg(false);
},2000);

}

}catch(err){
console.log(err);
}

}}
>
Yes
</button>

<button
className={styles.noBtn}
onClick={()=>setShowConfirm(false)}
>
No
</button>

</div>

</div>

</div>

)}
{successMsg && (

<div className={styles.successOverlay}>

<div className={styles.successPopup}>

<button
className={styles.closeBtn}
onClick={()=>setSuccessMsg(false)}
>
✖
</button>

<div className={styles.iconCircle}>
✓
</div>

<h2>Address Saved Successfully</h2>

<p>Your delivery address has been updated.</p>

</div>

</div>

)}

<div className={styles.wrapper}>

<div className={styles.left}>

<h2>Delivery Address</h2>


{address && address.address ? (

<div className={styles.addressBox}>

<h4>{address.full_name}</h4>

{editMode ? (

<>

<textarea
value={newAddress}
onChange={(e)=>setNewAddress(e.target.value)}
className={styles.input}
/>

<select
value={country}
onChange={(e)=>setCountry(e.target.value)}
>

<option>Select Country</option>

{countries.map(c=>(
<option
key={c.country}
value={c.country}
>
{c.country}
</option>
))}

</select>

<select
value={state}
onChange={(e)=>setState(e.target.value)}
>

<option>Select State</option>

{states.map(s=>(
<option
key={s.name}
value={s.name}
>
{s.name}
</option>
))}

</select>


<select
value={city}
onChange={(e)=>{

setCity(e.target.value);

fetch(
`https://api.postalpincode.in/postoffice/${e.target.value}`
)
.then(res=>res.json())
.then(data=>{

if(data[0].Status==="Success"){

const codes = data[0].PostOffice.map(
office=>office.Pincode
);

const unique=[...new Set(codes)];

setPincodes(unique);   // ✅ store all pincodes

setPincode("");        // reset selected pincode

}

});

}}
>

<option>Select City</option>

{cities.map(c=>(
<option key={c} value={c}>
{c}
</option>
))}

</select>
<select
value={pincode}
onChange={(e)=>setPincode(e.target.value)}
className={styles.input}
>

<option value="">Select Pincode</option>

{pincodes.map(code=>(
<option key={code} value={code}>
{code}
</option>
))}

</select>

<button
className={styles.saveBtn}
onClick={()=>{

if(!newAddress || !country || !state || !city || !pincode){
alert("Please fill complete address");
return;
}

/* OPEN CUSTOM POPUP */

setShowConfirm(true);

}}
>
Save Address
</button>


<button
className={styles.cancelBtn}
onClick={()=>setEditMode(false)}
>
Cancel
</button>

</>

):(

<>

<p>{address.address}</p>

<p>
{address.city}, {address.state}
</p>

<p>
{address.country} - {address.pincode}
</p>

<p>📞 {address.phone}</p>

<button
className={styles.changeBtn}
onClick={()=>{

setEditMode(true);

setNewAddress(address.address || "");
setCountry(address.country || "");
setState(address.state || "");
setCity(address.city || "");
setPincode(address.pincode || "");

}}
>
Change Address
</button>

</>

)}

</div>

):(

<div className={styles.noAddress}>
<p>No address found</p>
<button onClick={()=>navigate(`/profile/${userId}`)}>
Add Address
</button>
</div>

)}


<h2 className={styles.itemsTitle}>
  Order Items ({cartItems.length})
</h2>

{cartItems.map(item=>(

<div key={item.cart_id || item.product_id} className={styles.itemCard}>

  {/* LEFT CONTENT */}
  <div className={styles.itemLeft}>

    <h3 className={styles.itemTitle}>
      {item.name}
    </h3>

    <p className={styles.itemMeta}>
      Quantity: {item.quantity}
    </p>

    <p className={styles.itemPrice}>
      ₹ {formatPrice(item.final_price)}
    </p>

    <p className={styles.itemTotal}>
      Total: ₹ {formatPrice(item.total_price)}
    </p>

  </div>

  {/* RIGHT IMAGE */}
  <div className={styles.itemRight}>

    <img
      src={`https://api.mahayashada.org/uploads/${
        item.product_type === "book"
          ? "books"
          : "items"
      }/${item.image}`}
      alt={item.name}
      className={styles.checkoutLargeImg}
    />

  </div>

</div>

))}

</div>


<div className={styles.right}>

<h3>Price Details</h3>

<div className={styles.row}>
<span>
Items (
{cartItems.reduce((sum,item)=>sum + item.quantity,0)}
)
</span>
<span>₹ {formatPrice(itemsTotal)}</span>
</div>


<div className={styles.row}>
<span>Delivery</span>
<span>
{deliveryCharge===0 ? "FREE" : `₹ ${deliveryCharge}`}
</span>
</div>


<div className={styles.totalRow}>
<strong>Total</strong>
<strong>₹ {formatPrice(totalAmount)}</strong>
</div>


<button
className={styles.payBtn}
disabled={!address || !address.address}
onClick={()=>{

sessionStorage.removeItem("buyNowMode");

navigate("/payment",{
state:{
itemTotal:itemsTotal,
deliveryCharge,
totalAmount,

customerName:address.full_name,
customerAddress:address.address,
customerPhone:address.phone,

country:address.country,
state:address.state,
city:address.city,
pincode:address.pincode
}
})

}}
>
Proceed to Payment
</button>


</div>

</div>

</>
)

}

export default Checkout;