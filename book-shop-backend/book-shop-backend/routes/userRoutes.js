const router = require("express").Router();
const bcrypt = require("bcrypt");
const db = require("../db");
const sendEmail = require("../utils/sendEmail");

/*
========================
HELPER: NORMALIZE IDENTIFIER
========================
*/
const normalizeIdentifier = (value) => {
  if (!value) return value;

  value = value.toString().trim().replace(/\s+/g, "");

  // if mobile number, keep last 10 digits
  if (/^\+?\d+$/.test(value)) {
    value = value.replace(/\D/g, "").slice(-10);
  }

  return value;
};


const otpStore = {}; // temporary OTP storage


/*
========================
USER REGISTER
========================
*/
router.post("/register", async (req, res) => {
  const { name, mobile, email, address, password } = req.body;

  if (!mobile || !email || !password) {
    return res.status(400).json({ message: "Required fields missing" });
  }

  const cleanMobile = normalizeIdentifier(mobile);
  const cleanEmail = email.trim();

  db.query(
    "SELECT id FROM users WHERE email=? OR mobile=?",
    [cleanEmail, cleanMobile],
    async (err, result) => {
      if (err) {
        console.log("Register check error:", err.sqlMessage);
        return res.status(500).json({ message: "Server error" });
      }

      if (result.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (name, mobile, email, address, password) VALUES (?,?,?,?,?)",
        [name, cleanMobile, cleanEmail, address, hashedPassword],
        (err2, insertResult) => {
          if (err2) {
            console.log("Register insert error:", err2.sqlMessage);
            return res.status(500).json({ message: "Insert failed" });
          }

          res.json({
            message: "User registered successfully",
            userId: insertResult.insertId
          });
        }
      );
    }
  );
});

/*
========================
USER LOGIN (FIXED)
========================
*/
router.post("/login", (req, res) => {
  let { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  identifier = normalizeIdentifier(identifier);

  db.query(
    "SELECT * FROM users WHERE email=? OR mobile=?",
    [identifier, identifier],
    async (err, result) => {
      if (err) {
        console.log("Login query error:", err.sqlMessage);
        return res.status(500).json({ message: "Server error" });
      }

      if (!result || result.length === 0) {
  return res.status(400).json({
    message: "Invalid username or password. Please try again."
  });
}

      const isMatch = await bcrypt.compare(password, result[0].password);

      if (!isMatch) {
  return res.status(400).json({
    message: "Invalid username or password. Please try again."
  });
}

      res.json({
        message: "User login successful",
        userId: result[0].id
      });
    }
  );
});

/*
========================
FORGOT PASSWORD (FIXED)
========================
*/
router.post("/forgot-password", (req, res) => {
  let { emailOrPhone } = req.body;

  emailOrPhone = normalizeIdentifier(emailOrPhone);

  db.query(
    "SELECT id FROM users WHERE email=? OR mobile=?",
    [emailOrPhone, emailOrPhone],
    (err, result) => {
      if (err) {
        console.log("Forgot password error:", err.sqlMessage);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        message: "User found",
        userId: result[0].id
      });
    }
  );
});



/*
========================
SEND OTP
========================
*/
router.post("/send-otp", async (req, res) => {

  let { emailOrPhone } = req.body;
  emailOrPhone = normalizeIdentifier(emailOrPhone);

  db.query(
    "SELECT id,email,mobile FROM users WHERE email=? OR mobile=?",
    [emailOrPhone, emailOrPhone],
    async (err, result) => {

      if (err) {
        console.log("OTP query error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      const user = result[0];

      const otp = Math.floor(100000 + Math.random() * 900000);

      otpStore[user.id] = otp;

      const html = `
      <h2>Password Reset OTP</h2>
      <p>Your OTP for password reset is:</p>
      <h1 style="color:#0e4752">${otp}</h1>
      <p>This OTP will expire in 5 minutes.</p>
      `;

      try {

        if (user.email) {
          await sendEmail(
            user.email,
            "Password Reset OTP",
            html
          );
        }

        console.log("OTP:", otp);

        res.json({
          message: "OTP sent successfully",
          userId: user.id
        });

      } catch (error) {

        console.log("Email send error:", error);

        res.status(500).json({
          message: "Failed to send OTP"
        });

      }

    }
  );
});


/*
========================
VERIFY OTP
========================
*/
router.post("/verify-otp", (req, res) => {

  const { userId, otp } = req.body;

  if (otpStore[userId] == otp) {

    delete otpStore[userId];

    res.json({
      message: "OTP verified"
    });

  } else {

    res.status(400).json({
      message: "Invalid OTP"
    });

  }

});



/*
========================
GET USER PROFILE
========================
*/
router.get("/:id", (req, res) => {
  db.query(
    "SELECT name, email, mobile, address FROM users WHERE id=?",
    [req.params.id],
    (err, result) => {
      if (err) {
        console.log("User fetch error:", err.sqlMessage);
        return res.status(500).json({ message: "Database error" });
      }

      if (!result || result.length === 0) {
    return res.status(400).json({
message:"Invalid username or password"
});
      }

      res.json(result[0]);
    }
  );
});

/*
========================
UPDATE USER PROFILE
========================
*/
router.put("/:id", (req, res) => {
  const { name, email, mobile, address } = req.body;

  const cleanMobile = normalizeIdentifier(mobile);
  const cleanEmail = email.trim();

  db.query(
    "UPDATE users SET name=?, email=?, mobile=?, address=? WHERE id=?",
    [name, cleanEmail, cleanMobile, address, req.params.id],
    (err) => {
      if (err) {
        console.log("User update error:", err.sqlMessage);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({ message: "Profile updated successfully" });
    }
  );
});

/*
========================
RESET PASSWORD
========================
*/
router.post("/reset-password", async (req, res) => {
  const { userId, newPassword } = req.body;

  if (!userId || !newPassword) {
    return res.status(400).json({ message: "Invalid request" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  db.query(
    "UPDATE users SET password=? WHERE id=?",
    [hashedPassword, userId],
    (err) => {
      if (err) {
        console.log("Reset password error:", err.sqlMessage);
        return res.status(500).json({ message: "Password update failed" });
      }

      res.json({ message: "Password reset successful" });
    }
  );
});

module.exports = router;
