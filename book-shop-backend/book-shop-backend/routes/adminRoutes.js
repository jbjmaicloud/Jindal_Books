const router = require("express").Router();
const bcrypt = require("bcrypt");
const db = require("../db");

const sendEmail = require("../utils/sendEmail");

const adminOtpStore = {};

/*
====================================================
ADMIN LOGIN (EMAIL OR MOBILE)
====================================================
*/
router.post("/login", (req, res) => {
  let { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  identifier = identifier.toString().trim().replace(/\s+/g, "");

  // If identifier looks like phone number, normalize it
  if (/^\+?\d+$/.test(identifier)) {
    identifier = identifier.replace(/\D/g, "").slice(-10);
  }

  db.query(
    "SELECT * FROM admin WHERE email=? OR phone=?",
    [identifier, identifier],
    async (err, result) => {
      if (err) {
        console.log("Login DB Error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result || result.length === 0) {
        return res.status(400).json({
  message: "Invalid username or password. Please try again."
});
      }

      try {
        const isMatch = await bcrypt.compare(
          password,
          result[0].password
        );

        if (!isMatch) {
          return res.status(400).json({ message: "Invalid password" });
        }

        // ✅ Update last login time
        db.query(
          "UPDATE admin SET last_login = NOW() WHERE id = ?",
          [result[0].id],
          (updateErr) => {
            if (updateErr) {
              console.log("Last login update error:", updateErr);
            }
          }
        );

        res.json({
          message: "Admin login successful",
          adminId: result[0].id
        });

      } catch (error) {
        console.log("Bcrypt error:", error);
        return res.status(500).json({ message: "Authentication error" });
      }
    }
  );
});

/*
====================================================
GET ADMIN PROFILE
====================================================
*/
router.get("/:id", (req, res) => {
  const adminId = req.params.id;

  db.query(
    "SELECT name, email, phone AS mobile, password, last_login FROM admin WHERE id=?",
    [adminId],
    (err, result) => {
      if (err) {
        console.log("Fetch admin error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({ message: "Admin not found" });
      }

      res.json(result[0]);
    }
  );
});

/*
====================================================
ADMIN FORGOT PASSWORD
====================================================
*/
/*
====================================================
ADMIN SEND OTP
====================================================
*/

router.post("/forgot-password", async (req, res) => {

  let { emailOrPhone } = req.body;

  if (!emailOrPhone) {
    return res.status(400).json({
      message: "Email or phone required"
    });
  }

  emailOrPhone = emailOrPhone.toString().trim();

  db.query(
    "SELECT * FROM admin WHERE email=? OR phone=?",
    [emailOrPhone, emailOrPhone],
    async (err, result) => {

      if (err) {
        console.log("Forgot password DB error:", err);
        return res.status(500).json({
          message: "Database error"
        });
      }

      if (!result.length) {
        return res.status(404).json({
          message: "Admin not found"
        });
      }

      const admin = result[0];

      const otp =
        Math.floor(100000 + Math.random() * 900000);

      adminOtpStore[admin.id] = otp;

      const html = `
        <h2>Admin Password Reset OTP</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
      `;

      try {

        if (admin.email) {

          await sendEmail(
            admin.email,
            "Admin Password Reset OTP",
            html
          );

        }

        console.log("ADMIN OTP:", otp);

        res.json({
          message: "OTP sent successfully",
          adminId: admin.id
        });

      }

      catch (error) {

        console.log(error);

        res.status(500).json({
          message: "Failed to send OTP"
        });

      }

    }

  );

});


/*
====================================================
ADMIN VERIFY OTP
====================================================
*/

router.post("/verify-otp", (req, res) => {

  const { adminId, otp } = req.body;

  if (adminOtpStore[adminId] == otp) {

    delete adminOtpStore[adminId];

    res.json({
      message: "OTP verified"
    });

  }

  else {

    res.status(400).json({
      message: "Invalid OTP"
    });

  }

});

/*
====================================================
UPDATE BOOK
====================================================
*/
router.put("/update-book/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE books SET ? WHERE id = ?",
    [req.body, id],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });
      res.json({ message: "Book updated" });
    }
  );
});


/*
====================================================
UPDATE ITEM
====================================================
*/
router.put("/update-item/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE items SET ? WHERE id = ?",
    [req.body, id],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });
      res.json({ message: "Item updated" });
    }
  );
});


/*
====================================================
ADMIN RESET PASSWORD
====================================================
*/
router.post("/reset-password", async (req, res) => {
  const { adminId, newPassword } = req.body;

  if (!adminId || !newPassword) {
    return res.status(400).json({ message: "Missing data" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    db.query(
      "UPDATE admin SET password = ? WHERE id = ?",
      [hashedPassword, adminId],
      (err) => {
        if (err) {
          console.log("Reset password DB error:", err);
          return res
            .status(500)
            .json({ message: "Password update failed" });
        }

        res.json({ message: "Password reset successful" });
      }
    );

  } catch (error) {
    console.log("Hashing error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


/*
====================================================
ADMIN ADD BOOK
====================================================
*/
router.post("/add-book", (req, res) => {
  const {
    name,
    author,
    publisher,
    edition
  } = req.body;

  db.query(
    `SELECT id FROM books 
     WHERE LOWER(name)=LOWER(?) 
     AND LOWER(author)=LOWER(?) 
     AND LOWER(publisher)=LOWER(?) 
     AND edition=?`,
    [name, author, publisher, edition],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Database error" });
      }

      if (result.length > 0) {
        return res.status(400).json({
          message: "This book already exists"
        });
      }

      db.query(
        "INSERT INTO books SET ?",
        req.body,
        (err2) => {
          if (err2) {
            console.log(err2);
            return res.status(500).json({
              message: "Insert failed"
            });
          }

          res.json({
            message: "Book added successfully"
          });
        }
      );
    }
  );
});


/*
====================================================
ADMIN ADD ITEM
====================================================
*/
router.post("/add-item", (req, res) => {
  const { item_type, brand, sub_category } = req.body;

  db.query(
    `SELECT id FROM items
     WHERE LOWER(item_type)=LOWER(?)
     AND LOWER(brand)=LOWER(?)
     AND LOWER(sub_category)=LOWER(?)`,
    [item_type, brand, sub_category],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Database error" });
      }

      if (result.length > 0) {
        return res.status(400).json({
          message: "This item already exists"
        });
      }

      db.query(
        "INSERT INTO items SET ?",
        req.body,
        (err2) => {
          if (err2) {
            console.log(err2);
            return res.status(500).json({
              message: "Insert failed"
            });
          }

          res.json({
            message: "Item added successfully"
          });
        }
      );
    }
  );
});


router.get("/dashboard", async (req, res) => {
  try {
    const [products] = await db.promise().query("SELECT COUNT(*) AS total FROM books");
    const [orders] = await db.promise().query("SELECT COUNT(*) AS total FROM order_master");
    const [users] = await db.promise().query("SELECT COUNT(*) AS total FROM users");
    const [revenue] = await db.promise().query("SELECT SUM(final_amount) AS total FROM order_master WHERE order_status='DELIVERED'");

    res.json({
      products: products[0].total,
      orders: orders[0].total,
      users: users[0].total,
      revenue: revenue[0].total || 0
    });
  } catch (err) {
    res.status(500).json({ message: "Dashboard error" });
  }
});


router.put("/update/:id", (req, res) => {

  const { id } = req.params;
  const { mobile, password } = req.body;

  db.query(
    "UPDATE admin SET phone=?, password=? WHERE id=?",
    [mobile, password, id],
    (err) => {

      if (err) {
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({
        message: "Admin updated successfully"
      });

    }
  );

});


module.exports = router;