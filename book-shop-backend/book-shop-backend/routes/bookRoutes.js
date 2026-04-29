const router = require("express").Router();
const db = require("../db");
const upload = require("../middleware/upload");

/* ===============================
   GET ALL BOOKS
================================ */
router.get("/", (req, res) => {
  db.query(
    "SELECT *,'book' AS product_type FROM books WHERE is_active = TRUE",
    (err, result) => {
      if (err) {
        console.log("Books fetch error:", err);
        return res.status(500).json([]);
      }
      res.json(result || []);
    }
  );
});

const fs = require("fs");
const path = require("path");

router.post("/add", upload.single("image"), (req, res) => {

  const {
  name,
  price,
  category,
  quantity,
  description,
  book_set,
  author,
  publisher,
  language,
  pages,
  edition,
  rating,
  off_percent
} = req.body;

db.query(
`INSERT INTO books
(name, price, category, quantity, description,
book_set, author, publisher, language, pages,
edition, rating, off_percent, image)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
[
name || "",
price ? Number(price) : 0,
category || "",
quantity ? Number(quantity) : 0,
description || "",
book_set ? Number(book_set) : 0,
author || "",
publisher || "",
language || "",
pages ? Number(pages) : 0,
edition || "",
rating ? Number(rating) : 0,
off_percent ? Number(off_percent) : 0
],
    (err, result) => {

      if (err) {
        console.log("Insert error:", err);
        return res.status(500).json({ message: "Insert failed" });
      }

      const bookId = result.insertId;

      if (!req.file) {
        return res.json({ message: "Book added without image" });
      }

      const ext = path.extname(req.file.originalname);

      const safeName = name.toLowerCase().replace(/\s+/g, "-");

      const newFileName = `${bookId}-${safeName}${ext}`;

      const oldPath = req.file.path;
      const newPath = `uploads/books/${newFileName}`;

     try {

  if (fs.existsSync(oldPath)) {
  fs.renameSync(oldPath, newPath);
} else {
  console.log("File not found:", oldPath);
}

  db.query(
  "UPDATE books SET image=? WHERE id=?",
  [newFileName, bookId],
  (err) => {
    if (err) {
      console.log("Image update error:", err);
      return res.status(500).json({ message: "Image update failed" });
    }

    res.json({
      message: "Book added successfully"
    });
  }
);

} catch (err) {

  console.log("Image rename error:", err);

  res.status(500).json({
    message: "Image upload failed"
  });

}

    }
  );

});

router.put("/update/:id", upload.single("image"), (req, res) => {

const { id } = req.params;
const {
  name = "",
  price = "",
  category = "",
  quantity = "",
  description = "",
  book_set = "",
  author = "",
  publisher = "",
  language = "",
  pages = "",
  edition = "",
  rating = "",
  rating_count = "",
  off_percent = ""
} = req.body;

  if (req.file) {

    const image = req.file.filename;

    db.query("SELECT image FROM books WHERE id=?", [id], (err, rows) => {

      if (rows && rows[0] && rows[0].image) {

        const oldImage = `uploads/books/${rows[0].image}`;

        if (fs.existsSync(oldImage)) {
          fs.unlinkSync(oldImage);
        }

      }

      db.query(
        `UPDATE books
SET name=?, price=?, category=?, quantity=?, description=?, book_set=?,
author=?, publisher=?, language=?, pages=?, edition=?,
rating=?, rating_count=?, off_percent=?, image=?
WHERE id=?`,
       [
name,
price,
category,
quantity,
description,
book_set,
author,
publisher,
language,
pages,
edition,
rating,
rating_count,
off_percent,
image,
id
],
        (err) => {

          if (err) {
            console.log(err);
            return res.status(500).json({ message: "Update failed" });
          }

          res.json({ message: "Book updated with image" });

        }
      );

    });

  } else {

    db.query(
      `UPDATE books
SET name=?, price=?, category=?, quantity=?, description=?, book_set=?,
author=?, publisher=?, language=?, pages=?, edition=?,
rating=?, rating_count=?, off_percent=?
WHERE id=?`,
      [
name,
price,
category,
quantity,
description,
book_set,
author,
publisher,
language,
pages,
edition,
rating,
rating_count,
off_percent,
id
],
      (err) => {

        if (err) {
          return res.status(500).json({ message: "Update failed" });
        }

        res.json({ message: "Book updated" });

      }
    );

  }

});

/* ===============================
   SEARCH
================================ */
router.get("/search/:keyword", (req, res) => {
  let { keyword } = req.params;

  if (!keyword) {
  return res.json([]);
}
  keyword = keyword.toLowerCase().trim();
 const words = keyword.split(" ").filter(w => w.trim() !== "");

const likeConditions = words.map(() => `LOWER(name) LIKE ?`).join(" OR ");
const categoryConditions = words.map(() => `LOWER(category) LIKE ?`).join(" OR ");
const authorConditions = words.map(() => `LOWER(author) LIKE ?`).join(" OR ");

const values = words.flatMap(w => [`%${w}%`]);

  /* ================= BOOK SEARCH ================= */
 const bookQuery = `
SELECT 
  id,
  name,
  price,
  off_percent,
  rating,
  category,
  image,
  quantity,
  book_set,
  edition,
  author,
  'book' AS product_type
FROM books
WHERE is_active = TRUE
AND (
  ${likeConditions}
  OR ${categoryConditions}
  OR ${authorConditions}
)
`;
 db.query(
  bookQuery,
  [...values, ...values, ...values],
    (err, books) => {
      if (err) {
        console.log("Book search error:", err);
        return res.status(500).json([]);
      }
/* ================= ITEM SEARCH ================= */

const itemConditions = words.map(() => `
  LOWER(item_type) LIKE ?
  OR LOWER(sub_category) LIKE ?
  OR LOWER(main_category) LIKE ?
  OR LOWER(brand) LIKE ?
  OR LOWER(name) LIKE ?
`).join(" OR ");

const itemValues = words.flatMap(w => [
  `%${w}%`,
  `%${w}%`,
  `%${w}%`,
  `%${w}%`,
  `%${w}%`
]);

const itemQuery = `
SELECT 
  id,
  item_type AS name,
  price,
  discount AS off_percent,
  main_category,
  sub_category,
  brand,
  image,
  quantity,
  'item' AS product_type
FROM items
WHERE is_active = TRUE
AND (
  ${itemConditions}
)
`;

db.query(itemQuery, itemValues, (err2, items) => {
          if (err2) {
            console.log("Item search error:", err2);
            return res.status(500).json([]);
          }

          res.json([
            ...(books || []),
            ...(items || [])
          ]);
        }
      );
    }
  );
});

/* ===============================
   GET BOOKS BY CATEGORY
================================ */
router.get("/category/:category", (req, res) => {
  const { category } = req.params;

  db.query(
    `
    SELECT * FROM books
    WHERE FIND_IN_SET(?, category)
    `,
    [category],
    (err, result) => {
      if (err) {
        console.log("Category fetch error:", err);
        return res.status(500).json({
          message: "Failed to fetch category books"
        });
      }

      res.json(Array.isArray(result) ? result : []);
    }
  );
});


/* ===============================
   RELATED BOOKS
================================ */
router.get("/related/:id", (req, res) => {

const { id } = req.params;

db.query(
"SELECT category FROM books WHERE id=?",
[id],
(err, rows) => {

if(err || !rows.length){
return res.json([]);
}

const categories = rows[0].category.split(",");

const conditions = categories.map(c => `FIND_IN_SET('${c}', category)`);

const query = `
SELECT *
FROM books
WHERE id != ?
AND (${conditions.join(" OR ")})
LIMIT 6
`;

db.query(query,[id],(err,result)=>{

if(err){
console.log(err);
return res.json([]);
}

res.json(result);

});

});
});

/* ===============================
   UPDATE PRICE & DISCOUNT
================================ */
router.put("/update-price/:id", (req, res) => {
  const { price, off_percent } = req.body;
  const { id } = req.params;

  if (price == null || off_percent == null) {
    return res.status(400).json({
      message: "Price and discount required"
    });
  }

  db.query(
    "UPDATE books SET price = ?, off_percent = ? WHERE id = ?",
    [price, off_percent, id],
    (err) => {
      if (err) {
        console.log("Price update error:", err);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({
        message: "Price & discount updated successfully"
      });
    }
  );
});

/* ===============================
   GET SINGLE BOOK BY ID
================================ */
router.get("/:id", (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return res.status(400).json({
      message: "Invalid book id"
    });
  }

  db.query(
    "SELECT * FROM books WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        console.log("Single book fetch error:", err);
        return res.status(500).json({
          message: "Database error"
        });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({
          message: "Book not found"
        });
      }

      res.json(result[0]);
    }
  );
});

/* ===============================
   UPDATE QUANTITY (BOOKS / ITEMS)
================================ */

router.put("/update-quantity", (req, res) => {

  const { id, quantity, product_type } = req.body;

  if (!id || quantity === undefined || !product_type) {
    return res.status(400).json({ message: "Invalid data" });
  }

  let table = "";

  if (product_type === "book") {
    table = "books";
  } else if (product_type === "item") {
    table = "items";
  } else {
    return res.status(400).json({ message: "Invalid product type" });
  }

  db.query(
    `UPDATE ${table} SET quantity = ? WHERE id = ?`,
    [quantity, id],
    (err, result) => {

      if (err) {
        console.log("Quantity update error:", err);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({
        message: "Quantity updated successfully"
      });

    }
  );

});

module.exports = router;