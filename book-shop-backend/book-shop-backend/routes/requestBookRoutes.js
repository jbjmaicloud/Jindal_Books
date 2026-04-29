const router = require("express").Router();
const db = require("../db");

/* ================= REGEX ================= */

const nameRegex = /^[A-Za-z\s]{2,50}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const mobileRegex = /^[6-9]\d{9}$/;
const classRegex = /^[A-Za-z0-9\s\-]{1,20}$/;
const textRegex = /^[A-Za-z0-9\s\.,\-()]{2,100}$/;

/* ==================================================
   CREATE BOOK REQUEST (PRODUCTION VALIDATION)
================================================== */

router.post("/", (req, res) => {

  const {
    userId,
    name,
    email,
    mobile,
    bookTitle,
    publisher,
    author,
    className
  } = req.body;

  /* ================= AUTH CHECK ================= */

  if (!userId) {
    return res.status(401).json({
      message: "User not authenticated"
    });
  }

  /* ================= NAME VALIDATION ================= */

  if (!nameRegex.test(name)) {
    return res.status(400).json({
      message:
        "Name must contain only alphabets (2–50 characters)"
    });
  }

  /* ================= EMAIL VALIDATION ================= */

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      message: "Invalid email format"
    });
  }

  /* ================= MOBILE VALIDATION ================= */

  if (!mobileRegex.test(mobile)) {
    return res.status(400).json({
      message:
        "Mobile must be valid 10-digit Indian number"
    });
  }

  /* ================= BOOK TITLE ================= */

  if (!textRegex.test(bookTitle)) {
    return res.status(400).json({
      message: "Invalid book title"
    });
  }

  /* ================= PUBLISHER ================= */

  if (!textRegex.test(publisher)) {
    return res.status(400).json({
      message: "Invalid publisher name"
    });
  }

  /* ================= AUTHOR ================= */

  if (!textRegex.test(author)) {
    return res.status(400).json({
      message: "Invalid author name"
    });
  }

  /* ================= CLASS ================= */

  if (!classRegex.test(className)) {
    return res.status(400).json({
      message: "Invalid class format"
    });
  }

  /* ================= INSERT ================= */

  db.query(
    `
    INSERT INTO book_requests
    (user_id,name,email,mobile,book_title,publisher,author,class_name,is_sent,user_seen)
    VALUES (?,?,?,?,?,?,?,?,0,0)
    `,
    [
      userId,
      name.trim(),
      email.trim().toLowerCase(),
      mobile.trim(),
      bookTitle.trim(),
      publisher.trim(),
      author.trim(),
      className.trim()
    ],
    (err) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          message: "Database error"
        });

      }

      res.json({
        success: true,
        message: "Request submitted successfully"
      });

    }
  );

});

/* ==================================================
   ADMIN - GET ALL REQUESTS
================================================== */

router.get("/admin/all", (req, res) => {

  db.query(
    `SELECT * FROM book_requests ORDER BY id DESC`,
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Fetch failed"
        });
      }

      res.json(result);

    }
  );

});

/* ==================================================
   ADMIN - SEND NOTIFICATION
================================================== */

router.post("/admin/send", (req, res) => {

  const { requestId } = req.body;

  if (!requestId) {
    return res.status(400).json({
      message: "Request ID required"
    });
  }

  db.query(
    `
    UPDATE book_requests
    SET is_sent=1,user_seen=0,sent_at=NOW()
    WHERE id=?
    `,
    [requestId],
    (err) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Send failed"
        });
      }

      res.json({
        message: "Notification sent"
      });

    }
  );

});

/* ==================================================
   USER - GET UNSHOWN NOTIFICATION
================================================== */

router.get("/user/:userId", (req, res) => {

  const { userId } = req.params;

  db.query(
    `
    SELECT id, book_title
    FROM book_requests
    WHERE user_id=?
    AND is_sent=1
    AND user_seen=0
    ORDER BY id DESC
    LIMIT 1
    `,
    [userId],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json([]);
      }

      res.json(result);

    }
  );

});

/* ==================================================
   USER - MARK NOTIFICATION AS SEEN
================================================== */

router.put("/user/mark-seen/:id", (req, res) => {

  const { id } = req.params;

  db.query(
    `
    UPDATE book_requests
    SET user_seen=1
    WHERE id=?
    `,
    [id],
    (err) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Error"
        });
      }

      res.json({
        message: "Marked as seen"
      });

    }
  );

});

module.exports = router;