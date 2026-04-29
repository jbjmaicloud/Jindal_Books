import { useState, useEffect } from "react";
import styles from "../Styles/AdminDeliverySettings.module.css";

const AdminDeliverySettings = () => {

  const [country,setCountry] = useState("");
  const [state,setState] = useState("");
  const [district,setDistrict] = useState("");
  const [taluka,setTaluka] = useState("");
  const [city,setCity] = useState("");
  const [charge,setCharge] = useState(0);
const [editId, setEditId] = useState(null);
const [newPrice, setNewPrice] = useState("");
  const [zones,setZones] = useState([]);

useEffect(() => {

  const loadZones = async () => {
    try {
      const res = await fetch("https://api.mahayashada.org/api/delivery");
      const data = await res.json();

      console.log("Zones:", data); // 🔥 check in console

      if (Array.isArray(data)) {
        setZones(data);
      } else {
        setZones([]);
      }

    } catch (err) {
      console.log(err);
      setZones([]);
    }
  };

  loadZones();

}, []);
const updateCharge = async () => {

 if(!country || !state || !city){
    alert("All location fields required");
    return;
  }

  try{

    const res = await fetch(
      "https://api.mahayashada.org/api/delivery",
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
      body:JSON.stringify({
  country,
  state,
  city,
  delivery_charge:charge
})
      }
    )

    const data = await res.json();

    alert("Delivery zone added");

  // 🔥 Reload from DB (BEST WAY)
const refreshed = await fetch("https://api.mahayashada.org/api/delivery");
const newData = await refreshed.json();
setZones(newData);

    setCountry("")
    setState("")
    setDistrict("")
    setTaluka("")
    setCity("")
    setCharge(0)

  }catch(err){
    console.log(err);
  }

}

const updatePrice = async (id) => {

  const confirm = window.confirm("Are you sure you want to change the rate?");

  if (!confirm) return;

  try {
    await fetch(`https://api.mahayashada.org/api/delivery/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delivery_charge: newPrice })
    });

    // reload zones
    const refreshed = await fetch("https://api.mahayashada.org/api/delivery");
    const data = await refreshed.json();
    setZones(data);

    setEditId(null);
    setNewPrice("");

  } catch (err) {
    console.log(err);
  }
};

  return (

    <div className={styles.wrapper}>

  {/* LEFT SIDE - ZONES */}
  <div className={styles.leftSection}>

    <h3 className={styles.zoneTitle}>Existing Zones</h3>

    <div className={styles.zoneGrid}>
      {zones.length === 0 ? (
        <p>No zones added yet</p>
      ) : (
        zones.map(zone => (
          <div key={zone.id} className={styles.zoneCard}>

            <div className={styles.zoneAddress}>
              <strong>{zone.city}</strong>, {zone.taluka}
              <br />
              {zone.district}, {zone.state}, {zone.country}
            </div>

           <div className={styles.zoneRight}>

  {editId === zone.id ? (
    <>
      <input
        className={styles.priceInput}
        value={newPrice}
        onChange={(e) => setNewPrice(e.target.value)}
      />

      <button
        className={styles.saveBtn}
        onClick={() => updatePrice(zone.id)}
      >
        Save
      </button>

      <button
        className={styles.cancelBtn}
        onClick={() => {
          setEditId(null);
          setNewPrice("");
        }}
      >
        Cancel
      </button>
    </>
  ) : (
    <>
      <div className={styles.zoneCharge}>
        ₹ {zone.delivery_charge}
      </div>

      <button
        className={styles.editBtn}
        onClick={() => {
          setEditId(zone.id);
          setNewPrice(zone.delivery_charge);
        }}
      >
        Change
      </button>
    </>
  )}

</div>

          </div>
        ))
      )}
    </div>

  </div>


  {/* RIGHT SIDE - FORM */}
  <div className={styles.rightSection}>

    <div className={styles.card}>

      <h2 className={styles.title}>
        Add Delivery Zone
      </h2>

      {/* ALL YOUR FORM SAME (NO CHANGE BELOW) */}

      <div className={styles.inputGroup}>
        <label>Country</label>
        <input value={country} onChange={(e)=>setCountry(e.target.value)} />
      </div>

      <div className={styles.inputGroup}>
        <label>State</label>
        <input value={state} onChange={(e)=>setState(e.target.value)} />
      </div>

      <div className={styles.inputGroup}>
        <label>District</label>
        <input value={district} onChange={(e)=>setDistrict(e.target.value)} />
      </div>

      <div className={styles.inputGroup}>
        <label>Taluka</label>
        <input value={taluka} onChange={(e)=>setTaluka(e.target.value)} />
      </div>

      <div className={styles.inputGroup}>
        <label>City</label>
        <input value={city} onChange={(e)=>setCity(e.target.value)} />
      </div>

      <div className={styles.inputGroup}>
        <label>Delivery Charge ₹</label>
        <input
          type="number"
          value={charge}
          onChange={(e)=>setCharge(e.target.value)}
        />
      </div>

      <button onClick={updateCharge} className={styles.button}>
        Add Delivery Zone
      </button>

    </div>

  </div>

</div>

  );

};

export default AdminDeliverySettings;