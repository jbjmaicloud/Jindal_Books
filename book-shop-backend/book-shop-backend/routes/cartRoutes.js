const router = require("express").Router();
const db = require("../db");

/* ===============================
   ADD TO CART (WITH STOCK CHECK)
================================ */
router.post("/add", (req, res) => {
  const { userId, bookId, productType } = req.body;

  if (!userId || !bookId || !productType) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const table = productType === "book" ? "books" : "items";

  // 🔍 STEP 1: CHECK STOCK FIRST
  db.query(
    `SELECT quantity FROM ${table} WHERE id = ?`,
    [bookId],
    (err, stockResult) => {
      if (err || stockResult.length === 0) {
        console.error("Stock check error:", err);
        return res.status(500).json({ message: "Stock check failed" });
      }

      if (stockResult[0].quantity <= 0) {
        return res.status(400).json({ message: "Out of stock" });
      }

      // 🔍 STEP 2: CONTINUE EXISTING CART LOGIC
      db.query(
        "SELECT * FROM cart WHERE user_id=? AND book_id=? AND product_type=?",
        [userId, bookId, productType],
        (err2, existing) => {
          if (err2) {
            console.error("Add to cart SELECT error:", err2);
            return res.status(500).json({ message: "DB error" });
          }

          if (existing.length > 0) {
            db.query(
              "UPDATE cart SET quantity = quantity + 1 WHERE id=?",
              [existing[0].id],
              (err3) => {
                if (err3) {
                  console.error("Cart update error:", err3);
                  return res.status(500).json({ message: "DB error" });
                }

               return res.json({
  message: "Cart updated",
  cartId: existing[0].id
});
              }
            );
          } else {
           db.query(
  "INSERT INTO cart (user_id, book_id, quantity, product_type) VALUES (?,?,1,?)",
  [userId, bookId, productType],
  (err4, result) => {   // ✅ ADD result here
    if (err4) {
      console.error("Cart insert error:", err4);
      return res.status(500).json({ message: "DB error" });
    }

    return res.json({
      message: "Added to cart",
      cartId: result.insertId
    });
              }
            );
          }
        }
      );
    }
  );
});


/* ===============================
   UPDATE QUANTITY
================================ */
router.put("/update", (req, res) => {
  const { cartId, quantity } = req.body;

  if (!cartId || quantity == null) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  if (quantity < 1) {
    return res.status(400).json({ message: "Quantity must be at least 1" });
  }

  db.query(
    "UPDATE cart SET quantity=? WHERE id=?",
    [quantity, cartId],
    (err) => {
      if (err) {
        console.error("Update quantity error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      res.json({ message: "Quantity updated" });
    }
  );
});


/* ===============================
   GET USER CART
================================ */
router.get("/:userId", (req, res) => {
  const { userId } = req.params;

  db.query(
    `
    SELECT 
       
  c.id AS cart_id,
  c.quantity,
  c.product_type,
  c.book_id AS product_id,

  CASE 
    WHEN c.product_type='book' THEN b.image
    WHEN c.product_type='item' THEN i.image
  END AS image,

      CASE 
        WHEN c.product_type = 'book' THEN b.name
        WHEN c.product_type = 'item' THEN i.item_type
      END AS name,

      CASE 
        WHEN c.product_type = 'book' THEN b.price
        WHEN c.product_type = 'item' THEN i.price
      END AS mrp,

      CASE 
        WHEN c.product_type = 'book' THEN b.off_percent
        WHEN c.product_type = 'item' THEN i.discount
      END AS discount_percent,

      ROUND(
        CASE 
          WHEN c.product_type = 'book'
            THEN b.price - (b.price * b.off_percent / 100)
          WHEN c.product_type = 'item'
            THEN i.price - (i.price * i.discount / 100)
        END
      ) AS final_price,

      ROUND(
        (
          CASE 
            WHEN c.product_type = 'book'
              THEN b.price - (b.price * b.off_percent / 100)
            WHEN c.product_type = 'item'
              THEN i.price - (i.price * i.discount / 100)
          END
        ) * c.quantity
      ) AS total_price

    FROM cart c

    LEFT JOIN books b 
      ON c.book_id = b.id AND c.product_type = 'book'

    LEFT JOIN items i 
      ON c.book_id = i.id AND c.product_type = 'item'

    WHERE c.user_id = ?
    `,
    [userId],
    (err, result) => {
      if (err) {
        console.error("Cart fetch error:", err);
        return res.json([]);
      }

      res.json(result);
    }
  );
});


/* ===============================
   REMOVE FROM CART
================================ */
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM cart WHERE id=?",
    [id],
    (err) => {
      if (err) {
        console.error("Remove cart error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      res.json({ message: "Removed from cart" });
    }
  );
});

module.exports = router;