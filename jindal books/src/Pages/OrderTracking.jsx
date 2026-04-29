import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "../Styles/OrderTracking.module.css";

export default function OrderTracking(){

const { orderId } = useParams();
const navigate = useNavigate();
const [timeline,setTimeline] = useState([]);

useEffect(()=>{

fetch(`https://api.mahayashada.org/api/orders/tracking/${orderId}`)
.then(res=>res.json())
.then(data=>setTimeline(data));
},[orderId]);

return (

<div className={styles.pageWrapper}>

{/* BACK BUTTON */}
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

</div>

{/* CARD */}
<div className={styles.wrapper}>

<h2 className={styles.title}>Order Timeline</h2>

<div className={styles.timeline}>

{timeline.map((t,i)=>(

<div key={i} className={styles.item}>

<div>
<span className={styles.time}>{t.time}</span>
<span className={styles.status}> — {t.status}</span>
</div>

<div className={styles.location}>
{t.location}
</div>

</div>

))}

</div>

</div>

</div>

);

}