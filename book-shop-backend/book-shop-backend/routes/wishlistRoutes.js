const router = require("express").Router();
const db = require("../db");

/* ================= ADD / REMOVE WISHLIST ================= */
router.post("/toggle", (req, res) => {
  const { userId, bookId, productType } = req.body;

  if (!userId || !bookId || !productType) {
    return res.status(400).json({ message: "Missing data" });
  }

  db.query(
    "SELECT * FROM wishlist WHERE user_id=? AND book_id=? AND product_type=?",
    [userId, bookId, productType],
    (err, result) => {
      if (err) {
        console.log("Wishlist SELECT error:", err.sqlMessage);
        return res.status(500).json({ message: "DB error" });
      }

      // REMOVE
      if (result.length > 0) {
        db.query(
          "DELETE FROM wishlist WHERE id=?",
          [result[0].id],
          (err) => {
            if (err) {
              console.log("Wishlist DELETE error:", err.sqlMessage);
              return res.status(500).json({ message: "Delete failed" });
            }
            return res.json({ status: "removed" });
          }
        );
      }

      // ADD
      else {
        db.query(
          "INSERT INTO wishlist (user_id, book_id, product_type) VALUES (?,?,?)",
          [userId, bookId, productType],
          (err) => {
            if (err) {
              console.log("Wishlist INSERT error:", err.sqlMessage);
              return res.status(500).json({ message: "Insert failed" });
            }
            return res.json({ status: "added" });
          }
        );
      }
    }
  );
});

/* ================= GET USER WISHLIST ================= */
router.get("/:userId", (req, res) => {
  db.query(
  `
  SELECT 
    w.id AS wishlist_id,
    w.product_type,
    w.book_id AS product_id,

    CASE 
      WHEN w.product_type = 'book' THEN b.name
      WHEN w.product_type = 'item' THEN i.item_type
    END AS name,

    CASE 
      WHEN w.product_type = 'book' THEN b.price
      WHEN w.product_type = 'item' THEN i.price
    END AS mrp,

    CASE 
      WHEN w.product_type = 'book' THEN b.off_percent
      WHEN w.product_type = 'item' THEN i.discount
    END AS discount_percent,

    CASE 
      WHEN w.product_type = 'book' THEN b.image
      WHEN w.product_type = 'item' THEN i.image
    END AS image,

    ROUND(
      CASE 
        WHEN w.product_type = 'book'
          THEN b.price - (b.price * b.off_percent / 100)
        WHEN w.product_type = 'item'
          THEN i.price - (i.price * i.discount / 100)
      END
    ) AS final_price

  FROM wishlist w

  LEFT JOIN books b 
    ON w.book_id = b.id AND w.product_type = 'book'

  LEFT JOIN items i 
    ON w.book_id = i.id AND w.product_type = 'item'

  WHERE w.user_id = ?
  `,
  [req.params.userId],
    (err, result) => {
      if (err) {
        console.log("Wishlist FETCH error:", err.sqlMessage);
        return res.json([]);
      }

      res.json(result);
    }
  );
});

module.exports = router;
