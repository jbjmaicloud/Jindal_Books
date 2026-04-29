const router = require("express").Router();
const db = require("../db");

/* GET DELIVERY ZONES */
router.get("/", (req,res)=>{

  db.query(
    "SELECT * FROM delivery_zones ORDER BY id DESC",
    (err,result)=>{

      if(err){
        console.log(err);
        return res.status(500).json([]);
      }

      res.json(result); // MUST return array

    }
  );

});


/* ADD DELIVERY ZONE */
router.post("/", (req,res)=>{

  const {
  country,
  state,
  city,
  delivery_charge
} = req.body;

  if(!country || !state || !city){
  return res.status(400).json({message:"All fields required"});
}

  db.query(
    `INSERT INTO delivery_zones
(country,state,city,delivery_charge)
VALUES (?,?,?,?)`,
   [
  country,
  state,
  city,
  delivery_charge
],
    (err, result)=>{

      if(err){
        console.log(err);
        return res.status(500).json({message:"Insert failed"});
      }

      res.json({
        message:"Zone added",
        id: result.insertId   // ✅ IMPORTANT
      });

    }
  );

});

/* UPDATE DELIVERY CHARGE */
router.put("/:id", (req, res) => {

  const { id } = req.params;
  const { delivery_charge } = req.body;

  db.query(
    "UPDATE delivery_zones SET delivery_charge=? WHERE id=?",
    [delivery_charge, id],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({ message: "Charge updated" });
    }
  );

});

module.exports = router;