const router = require("express").Router();
const db = require("../db");


/* ================= UPDATE ADDRESS ================= */
router.put("/update-address/:userId", (req, res) => {

  const userId = req.params.userId;

  const {
    address,
    country,
    state,
    city,
    pincode
  } = req.body;

  if (!address || !country || !state || !city || !pincode) {
    return res.status(400).json({
      message: "All fields required"
    });
  }

  db.query(
    `
    UPDATE users
    SET
      address=?,
      country=?,
      state=?,
      city=?,
      pincode=?
    WHERE id=?
    `,
    [address, country, state, city, pincode, userId],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Database error"
        });
      }

      res.json({
        success: true,
        message: "Address updated successfully"
      });

    }
  );
});
/* ================= LOCATION DROPDOWNS ================= */

/* COUNTRY LIST */

router.get("/countries", async (req, res) => {

  try {

    const response = await fetch(
      "https://countriesnow.space/api/v0.1/countries"
    );

    const data = await response.json();

    res.json(data.data);

  } catch (err) {

    console.log(err);
    res.json([]);

  }

});


/* STATE LIST */

router.get("/states/:country", async (req, res) => {

  try {

    const response = await fetch(
      "https://countriesnow.space/api/v0.1/countries/states",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: req.params.country
        })
      }
    );

    const data = await response.json();

    res.json(data.data.states);

  } catch (err) {

    res.json([]);

  }

});




/* CITY + PINCODE */

router.get("/cities/:state", async (req, res) => {

  try {

    const response = await fetch(
      "https://countriesnow.space/api/v0.1/countries/state/cities",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: "India",
          state: req.params.state
        })
      }
    );

    const data = await response.json();

    res.json(data.data);

  } catch (err) {

    res.json([]);

  }

});


/* ================= GET CHECKOUT SUMMARY ================= */

router.get("/:userId", (req, res) => {

  const userId = req.params.userId;

  /* 1️⃣ GET CART ITEMS */

  db.query(
    `
    SELECT 
      c.id AS cart_id,
      c.quantity,
      c.product_type,
      c.book_id AS product_id,

      CASE 
        WHEN c.product_type='book' THEN b.name
        WHEN c.product_type='item' THEN i.item_type
      END AS name,
      CASE 
  WHEN c.product_type='book' THEN b.image
  WHEN c.product_type='item' THEN i.image
END AS image,

      ROUND(
        CASE 
          WHEN c.product_type='book'
            THEN b.price - (b.price*b.off_percent/100)
          WHEN c.product_type='item'
            THEN i.price - (i.price*i.discount/100)
        END
      ) AS final_price,

      ROUND(
        (
          CASE 
            WHEN c.product_type='book'
              THEN b.price - (b.price*b.off_percent/100)
            WHEN c.product_type='item'
              THEN i.price - (i.price*i.discount/100)
          END
        ) * c.quantity
      ) AS total_price

    FROM cart c
    LEFT JOIN books b 
      ON c.book_id=b.id AND c.product_type='book'
    LEFT JOIN items i 
      ON c.book_id=i.id AND c.product_type='item'
    WHERE c.user_id=?
    `,
    [userId],
    (err, cartItems) => {

      if (err) {
        console.log("Cart error:", err.sqlMessage);
        return res.status(500).json({ message: "Cart error" });
      }


      /* 2️⃣ GET USER ADDRESS */

      db.query(
        `
        SELECT
id,
name,
mobile,
address,
country,
state,
district,
taluka,
city,
pincode
FROM users
        WHERE id=?
        `,
        [userId],
        (err2, userData) => {

          if (err2) {
            console.log("User fetch error:", err2.sqlMessage);
            return res.status(500).json({ message: "User error" });
          }

          if (!userData.length) {
            return res.status(404).json({ message: "User not found" });
          }

          const user = userData[0];


          /* 3️⃣ GET DELIVERY CHARGE BASED ON LOCATION */

          db.query(
            `
           SELECT delivery_charge
FROM delivery_zones
WHERE
LOWER(country)=LOWER(?)
AND LOWER(state)=LOWER(?)
AND LOWER(city)=LOWER(?)
LIMIT 1
            `,
           [
  user.country,
  user.state,
  user.city
],
            (err3, zoneData) => {

              if (err3) {
                console.log("Zone fetch error:", err3.sqlMessage);
                return res.status(500).json({ message: "Delivery zone error" });
              }

              const deliveryCharge =
                zoneData.length ? zoneData[0].delivery_charge : 0;


              /* 4️⃣ RETURN RESPONSE */

              res.json({

                cartItems,

                deliveryCharge,

               defaultAddress: {
  id: user.id,
  full_name: user.name,
  phone: user.mobile,
  address: user.address,
  country: user.country,
  state: user.state,
  city: user.city,
  pincode: user.pincode
}

              });

            }
          );

        }
      );

    }
  );

});

router.get("/districts/:state",(req,res)=>{

const state = req.params.state;

db.query(
"SELECT DISTINCT district AS name FROM delivery_zones WHERE state=?",
[state],
(err,result)=>{

if(err) return res.json([]);

res.json(result);

});

});

module.exports = router;