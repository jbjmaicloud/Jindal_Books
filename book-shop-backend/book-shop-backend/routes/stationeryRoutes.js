const express = require("express");
const router = express.Router();
const db = require("../db");
const upload = require("../middleware/upload");

/* ==============================================
   GET STATIONERY MENU
============================================== */
router.get("/menu", (req, res) => {
  const sql = `
    SELECT DISTINCT item_type, sub_category
FROM items
WHERE main_category = 'Stationery'
AND is_active = TRUE
ORDER BY item_type, sub_category
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error("Menu Error:", err);
      return res.status(500).json({ success: false });
    }

    const menuMap = {};
rows.forEach(row => {

  const parent = row. sub_category;
  const child = row.item_type;

  if (!menuMap[parent]) {
    menuMap[parent] = {
      name: parent,
      children: []
    };
  }

  menuMap[parent].children.push({
    name: child,
    slug: child.toLowerCase().replace(/\s+/g, "-")
  });

});

    res.json({
      success: true,
      data: Object.values(menuMap)
    });
  });
});


/* ==============================================
   GET BRANDS BY ITEM TYPE
============================================== */
router.get("/brands/:type", (req, res) => {
  const { type } = req.params;

  const itemType = type.replace(/-/g, " ").toLowerCase();

 
const sql = `
SELECT brand
FROM items
WHERE LOWER(item_type) = ?
AND brand IS NOT NULL
AND brand != ''
AND is_active = TRUE
GROUP BY LOWER(TRIM(brand))
ORDER BY brand ASC
`;

  db.query(sql, [itemType], (err, rows) => {
    if (err) {
      console.error("Brand Error:", err);
      return res.status(500).json({ success: false });
    }

    res.json({
      success: true,
      data: rows.map(r => r.brand)
    });
  });
});


/* ==============================================
   GET PRODUCTS BY ITEM TYPE + BRAND
============================================== */
router.get("/products/:type/:brand", (req, res) => {
  const { type, brand } = req.params;

  const itemType = type.replace(/-/g, " ").toLowerCase();
 const brandName =
  brand && brand !== "all"
    ? brand.toLowerCase().trim()
    : null;

  let sql = `
    SELECT *
    FROM items
    WHERE LOWER(item_type) = ?
      AND main_category = 'Stationery'
      AND is_active = TRUE
  `;

  let values = [itemType];

  if (brandName) {
   sql += " AND LOWER(TRIM(brand)) = ?";
   values.push(brandName);}

  db.query(sql, values, (err, rows) => {
    if (err) {
      console.error("Product Error:", err);
      return res.status(500).json({ success: false });
    }

    res.json({
      success: true,
      data: rows
    });
  });
});


/* ==============================================
   GET RELATED PRODUCTS
============================================== */
router.get("/related/:type/:id", (req, res) => {
  const { type, id } = req.params;

  db.query(
    `
    SELECT *
    FROM items
    WHERE item_type = ?
      AND id != ?
      AND is_active = TRUE
    LIMIT 6
    `,
    [type, id],
    (err, result) => {
      if (err) return res.json([]);
      res.json(result);
    }
  );
});


/* ==============================================
   GET SINGLE ITEM
============================================== */
router.get("/item/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    `
    SELECT *
    FROM items
    WHERE id = ?
      AND is_active = TRUE
    `,
    [id],
    (err, result) => {
      if (err) return res.status(500).json(null);
      res.json(result[0] || null);
    }
  );
});


router.get("/all", (req, res) => {
  db.query(
    `
    SELECT *
    FROM items
    WHERE main_category = 'Stationery'
      AND is_active = TRUE
    ORDER BY id DESC
    `,
    (err, result) => {
      if (err) {
        return res.status(500).json({ success: false });
      }
      res.json({
        success: true,
        data: result
      });
    }
  );
});


router.put("/update/:id", upload.single("image"), (req, res) => {

  const { id } = req.params;
 const { name, item_type, brand, sub_category, price, quantity, description } = req.body;

  let image = req.file ? req.file.filename : null;

  if (image) {

    db.query(
      `UPDATE items
       SET name=?, item_type=?, brand=?, sub_category=?, price=?, quantity=?, description=?, image=?
       WHERE id=?`,
      [name, item_type, brand, sub_category, price, quantity, description, image, id],
      (err) => {

        if (err) {
          console.log(err);
          return res.status(500).json({ message: "Update failed" });
        }

        res.json({ message: "Item updated with image" });

      }
    );

  } else {


  db.query(
    `UPDATE items
      SET name=?, item_type=?, brand=?, sub_category=?, price=?, quantity=?, description=?
       WHERE id=?`,
    [name, item_type, brand, sub_category, price, quantity, description, id],
      (err) => {

        if (err) {
          return res.status(500).json({ message: "Update failed" });
        }

        res.json({ message: "Item updated" });

      }
    );

  }

});

router.post("/add-item", upload.single("image"), (req, res) => {
const {
  name,
  item_type,
  main_category,
  sub_category,
  brand,
  description,
  price,
  discount,
  quantity,
} = req.body;


const activeStatus = 1;

 db.query(
`INSERT INTO items
(name, item_type, main_category, sub_category, brand, description, price, discount, quantity, is_active, image)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
[
name,
item_type,
main_category,
sub_category,
brand,
description,
price,
discount,
quantity,
activeStatus
],
    (err, result) => {

      if (err) {
        console.log("Insert Item Error:", err);
        return res.status(500).json({ success: false });
      }

      const itemId = result.insertId;

      if (!req.file) {
        return res.json({ success: true });
      }

      const ext = require("path").extname(req.file.originalname);
      const safeName = item_type.toLowerCase().replace(/\s+/g, "-");

      const newName = `${itemId}-${safeName}${ext}`;

      const fs = require("fs");

      fs.renameSync(
        req.file.path,
        `uploads/items/${newName}`
      );

      db.query(
        "UPDATE items SET image=? WHERE id=?",
        [newName, itemId]
      );

      res.json({
        success: true,
        message: "Item added successfully"
      });

    }
  );
});

module.exports = router;