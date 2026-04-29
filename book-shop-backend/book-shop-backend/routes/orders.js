const router = require("express").Router();
const db = require("../db");
const sendEmail = require("../utils/sendEmail");

/*
==================================================
PLACE ORDER
==================================================
*/
router.post("/place", (req, res) => {

  console.log("PLACE ORDER BODY:", req.body);

  const {
    userId,
    paymentType = "COD",
    deliveryCharge = 0,
    customerName,
    customerAddress,
    customerPhone,
    country,
    state,
    district,
    taluka,
    city,
    directBuyItem
  } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "User not logged in" });
  }

  db.getConnection((err, connection) => {

    if (err) {
      console.log("Connection error:", err);
      return res.status(500).json({ message: "Database connection error" });
    }

    connection.beginTransaction((err) => {

      if (err) {
        connection.release();
        return res.status(500).json({ message: "Transaction start failed" });
      }

      /* ================= HANDLE ORDER FUNCTION ================= */

      const handleOrder = (cartItems) => {

        if (!cartItems || !cartItems.length) {
          return connection.rollback(() => {
            connection.release();
            res.status(400).json({ message: "No items to order" });
          });
        }

        const processedItems = cartItems.map((item) => {

          const discountPercent = Number(item.off_percent) || 0;

          const discountedAmount = Math.round(
            item.product_rate -
            (item.product_rate * discountPercent) / 100
          );

          return {
            ...item,
            discounted_amount: discountedAmount,
            total_amount: discountedAmount * item.quantity,
          };

        });

        const itemsTotal = processedItems.reduce(
          (sum, i) => sum + i.total_amount,
          0
        );

        const finalAmount = itemsTotal + Number(deliveryCharge);

        const now = new Date();

        const invoiceNo =
          now.getFullYear().toString() +
          String(now.getMonth() + 1).padStart(2, "0") +
          String(now.getDate()).padStart(2, "0") +
          String(now.getHours()).padStart(2, "0") +
          String(now.getMinutes()).padStart(2, "0") +
          String(now.getSeconds()).padStart(2, "0");

        const customer = processedItems[0];

        const paymentStatus =
          paymentType === "COD" ? "PENDING" : "PAID";

        /* INSERT ORDER MASTER */

        connection.query(
          `INSERT INTO order_master
          (
            invoice_no,
            user_id,
            customer_name,
            customer_address,
            customer_phone,
            country,
            state,
            district,
            taluka,
            city,
            total_amount,
            discount_amount,
            final_amount,
            delivery_charge,
            payment_status,
            order_status,
            payment_type,
            created_by,
            is_seen,
            preview_product_id,
            preview_product_type,
            preview_product_name
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            invoiceNo,
            userId,
            customerName,
            customerAddress,
            customerPhone,
            country,
            state,
            district,
            taluka,
            city,
            itemsTotal,
            0,
            finalAmount,
            deliveryCharge,
            paymentStatus,
            "PLACED",
            paymentType,
            userId,
            0,
            customer.book_id,
            customer.product_type,
            customer.product_name
          ],
          (err, result) => {

            if (err) {
              return connection.rollback(() => {
                connection.release();
                res.status(500).json({ message: "Order failed" });
              });
            }

            const orderId = result.insertId;
            // ✅ INSERT ORDER PLACED TRACKING ENTRY
connection.query(
  `INSERT INTO order_tracking
  (order_id,status,location,updated_by)
  VALUES (?,?,?,?)`,
  [orderId, "Order Placed", "Warehouse", "System"]
);

            const values = processedItems.map((item, index) => [
              orderId,
              index + 1,
              item.book_id,
              item.product_name,
              item.quantity,
              item.product_rate,
              item.discounted_amount,
              item.total_amount,
              item.product_type,
              userId
            ]);

            connection.query(
              `INSERT INTO order_details
              (order_id,serial_no,product_id,product_name,
              product_quantity,product_rate,discounted_amount,
              total_amount,product_type,created_by)
              VALUES ?`,
              [values],
              (err) => {

                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    res.status(500).json({ message: "Order details failed" });
                  });
                }

                /* ================= REDUCE STOCK ================= */
processedItems.forEach((item) => {

  const table =
    item.product_type === "book"
      ? "books"
      : "items";

  connection.query(
    `
    UPDATE ${table}
    SET quantity = quantity - ?
    WHERE id = ?
    AND quantity >= ?
    `,
    [item.quantity, item.book_id, item.quantity],
    (err, result) => {

      if (err || result.affectedRows === 0) {

        return connection.rollback(() => {

          connection.release();

          res.status(400).json({
            message: `${item.product_name} is out of stock`
          });

        });

      }

    }
  );

});
                connection.query(
                  `INSERT INTO payments
                  (order_id,user_id,payment_method,payment_status,invoice_no,amount,created_at)
                  VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                  [
                    orderId,
                    userId,
                    paymentType,
                    paymentType === "COD" ? "PENDING" : "SUCCESS",
                    invoiceNo,
                    finalAmount
                  ],
                  (err) => {

                    if (err) {
                      return connection.rollback(() => {
                        connection.release();
                        res.status(500).json({ message: "Payment failed" });
                      });
                    }

                    connection.query(
                      "DELETE FROM cart WHERE user_id=?",
                      [userId],
                      (err) => {

                        if (err) {
                          return connection.rollback(() => {
                            connection.release();
                            res.status(500).json({ message: "Cart clear failed" });
                          });
                        }

                        connection.commit((err) => {

                          if (err) {
                            return connection.rollback(() => {
                              connection.release();
                              res.status(500).json({ message: "Commit failed" });
                            });
                          }

                          connection.release();

                          res.json({
                            message: "Order placed successfully",
                            orderId
                          });

                        });

                      }
                    );

                  }
                );

              }
            );

          }
        );

      };

     /* ================= DIRECT BUY SUPPORT ================= */

if (directBuyItem) {

  const { product_id, product_type, quantity } = directBuyItem;

  connection.query(
    `
    SELECT 
      u.email AS customer_email,
      ? AS book_id,
      ? AS product_type,
      ? AS quantity,
      CASE 
        WHEN ?='book' THEN b.name
        ELSE i.item_type
      END AS product_name,
      CASE 
        WHEN ?='book' THEN b.price
        ELSE i.price
      END AS product_rate,
      CASE 
        WHEN ?='book' THEN b.off_percent
        ELSE i.discount
      END AS off_percent
    FROM users u
    LEFT JOIN books b ON b.id=? AND ?='book'
    LEFT JOIN items i ON i.id=? AND ?='item'
    WHERE u.id=?
    `,
    [
      product_id,
      product_type,
      quantity,
      product_type,
      product_type,
      product_type,
      product_id,
      product_type,
      product_id,
      product_type,
      userId
    ],
    (err, cartItems) => {

      if (err || !cartItems.length) {
        return connection.rollback(() => {
          connection.release();
          res.status(400).json({ message: "Direct order error" });
        });
      }

      return handleOrder(cartItems);

    }
  );

  return;
}


/* ================= NORMAL CART ORDER SUPPORT ================= */

connection.query(
  `
  SELECT 
    c.book_id,
    c.product_type,
    c.quantity,

    CASE 
      WHEN c.product_type='book' THEN b.name
      ELSE i.item_type
    END AS product_name,

    CASE 
      WHEN c.product_type='book' THEN b.price
      ELSE i.price
    END AS product_rate,

    CASE 
      WHEN c.product_type='book' THEN b.off_percent
      ELSE i.discount
    END AS off_percent

  FROM cart c

  LEFT JOIN books b 
    ON c.book_id=b.id AND c.product_type='book'

  LEFT JOIN items i 
    ON c.book_id=i.id AND c.product_type='item'

  WHERE c.user_id=?
  `,
  [userId],
  (err, cartItems) => {

    if (err || !cartItems.length) {
      return connection.rollback(() => {
        connection.release();
        res.status(400).json({ message: "Cart empty" });
      });
    }

    return handleOrder(cartItems);

  }
);

    });

  });

});



 router.get("/admin/user/:userId", (req, res) => {
  const { userId } = req.params;

  db.query(
`SELECT 
  om.order_id,
  om.invoice_no,
  om.user_id,
  om.order_status,
  om.final_amount,

  DATE_FORMAT(om.created_on,'%d-%m-%Y') AS order_date,

  GROUP_CONCAT(DISTINCT od.product_name SEPARATOR '||') AS products,

  /* DISPATCH */
  odsp.packed_by,
  odsp.verified_by,
  odsp.package_weight,
  odsp.no_of_packages,
  odsp.delivery_remark,

  /* SHIPMENT */
  odsh.courier_partner,
  odsh.tracking_number,
  odsh.pickup_date,
  odsh.expected_delivery_date,

  /* PACKED COMPLETE */
  (
    odsp.packed_by IS NOT NULL AND
    odsp.verified_by IS NOT NULL AND
    odsp.package_weight IS NOT NULL AND
    odsp.no_of_packages IS NOT NULL
  ) AS packed_complete,

  /* SHIPPED COMPLETE */
  (
    odsh.courier_partner IS NOT NULL AND
    odsh.tracking_number IS NOT NULL AND
    odsh.pickup_date IS NOT NULL AND
    odsh.expected_delivery_date IS NOT NULL
  ) AS shipped_complete,

  /* DYNAMIC STATUS */
  CASE
    WHEN om.order_status = 'SHIPPED' THEN 'SHIPPED'
    WHEN om.order_status = 'DELIVERED' THEN 'DELIVERED'
    WHEN om.order_status = 'CANCELLED' THEN 'CANCELLED'

    WHEN odsp.no_of_packages IS NOT NULL
    THEN CONCAT('Packages: ', odsp.no_of_packages)

    WHEN odsp.package_weight IS NOT NULL
    THEN CONCAT('Weight: ', odsp.package_weight)

    WHEN odsp.verified_by IS NOT NULL
    THEN CONCAT('Verified By: ', odsp.verified_by)

    WHEN odsp.packed_by IS NOT NULL
    THEN CONCAT('Packed By: ', odsp.packed_by)

    WHEN odsh.expected_delivery_date IS NOT NULL
    THEN CONCAT('Expected: ', odsh.expected_delivery_date)

    WHEN odsh.pickup_date IS NOT NULL
    THEN CONCAT('Pickup: ', odsh.pickup_date)

    WHEN odsh.tracking_number IS NOT NULL
    THEN CONCAT('Tracking: ', odsh.tracking_number)

    WHEN odsh.courier_partner IS NOT NULL
    THEN CONCAT('Courier: ', odsh.courier_partner)

    ELSE om.order_status
  END AS dynamic_status

FROM order_master om

JOIN order_details od
ON om.order_id = od.order_id

LEFT JOIN order_dispatch odsp
ON om.order_id = odsp.order_id

LEFT JOIN order_shipment odsh
ON om.order_id = odsh.order_id

WHERE om.user_id = ?

GROUP BY om.order_id
ORDER BY om.order_id DESC
`,
[userId],
    (err, result) => {
      if (err) {
        console.log("ADMIN USER DETAILS ERROR:", err);
        return res.status(500).json({ message: "Fetch failed" });
      }

      res.json(result);
    }
  );
});


/*
==================================================
ADMIN - GET ALL ORDERS
==================================================
*/
router.get("/admin/all", (req, res) => {

  db.query(
    `
    SELECT 
      u.id AS user_id,
      u.name AS customer_name,
      u.mobile AS customer_phone,
      u.address,

      COUNT(om.order_id) AS total_orders

    FROM users u

    LEFT JOIN order_master om
    ON u.id = om.user_id

    GROUP BY u.id

    ORDER BY u.id DESC
    `,
    (err, result) => {
      if (err) {
        console.log("ADMIN USERS ERROR:", err);
        return res.status(500).json([]);
      }

      res.json(result);
    }
  );

});
/*
==================================================
ADMIN - UPDATE ORDER STATUS
==================================================
*/
router.put("/admin/update-status/:orderId", (req, res) => {

  const { orderId } = req.params;
  let { status } = req.body;

  status = status.replace(/\s+/g, "_").toUpperCase();

  const allowedStatuses = [
    "PLACED",
    "PACKED",
    "OUT_OF_DELIVERY_AREA",
    "SHIPPED",
    "DELIVERED",
    "DELIVERY_FAILED",
    "RETURNED",
    "CANCELLED"
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  let query = `
    UPDATE order_master 
    SET order_status = ?
  `;

  let values = [status];

  if (status === "DELIVERED") {
    query += ", delivered_date = NOW()";
  }

  query += " WHERE order_id = ?";
  values.push(orderId);

  db.query(query, values, (err) => {

    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Update failed" });
    }

    db.query(
      "UPDATE order_details SET order_status=? WHERE order_id=?",
      [status, orderId]
    );

    // 🔥 ADD TRACKING INSERT
let trackingStatus = "";
let location = "Warehouse";



if (status === "SHIPPED") {

  db.query(
    `SELECT courier_partner, tracking_number, pickup_date, expected_delivery_date
     FROM order_shipment
     WHERE order_id=?`,
    [orderId],
    (err, rows) => {

      if (!err && rows.length) {

        const s = rows[0];

        if (
          s.courier_partner &&
          s.tracking_number &&
          s.pickup_date &&
          s.expected_delivery_date
        ) {

          db.query(
            `INSERT INTO order_tracking
            (order_id,status,location,updated_by)
            VALUES (?,?,?,?)`,
            [orderId, "Shipped", "In Transit", "Admin"]
          );

        }

      }

    }
  );

}
if (status === "DELIVERED") {

  db.query(
    `SELECT courier_partner, tracking_number, pickup_date, expected_delivery_date
     FROM order_shipment
     WHERE order_id=?`,
    [orderId],
    (err, rows) => {

      if (!err && rows.length) {

        const s = rows[0];

        if (
          s.courier_partner &&
          s.tracking_number &&
          s.pickup_date &&
          s.expected_delivery_date
        ) {

          db.query(
            `INSERT INTO order_tracking
            (order_id,status,location,updated_by)
            VALUES (?,?,?,?)`,
            [orderId, "Delivered", "Customer Location", "Admin"]
          );

        }

      }

    }
  );

}

    res.json({ message: "Order updated successfully" });

  });

});

/*
=====================================
USER - CANCEL ORDER ITEM
=====================================
*/

router.put("/user/cancel-item/:detailId", (req,res)=>{

const { detailId } = req.params;
const { reason } = req.body;

/* 1️⃣ GET ITEM DETAILS FIRST */
db.query(
`
SELECT product_id, product_quantity, product_type
FROM order_details
WHERE order_detail_id = ?
`,
[detailId],
(err, items)=>{

if(err || !items.length){
return res.status(500).json({message:"Item fetch failed"});
}

const item = items[0];

/* 2️⃣ CANCEL ORDER ITEM */
db.query(
`
UPDATE order_details
SET order_status = 'CANCELLED',
cancel_reason = ?
WHERE order_detail_id = ?
AND order_status = 'PLACED'
`,
[reason, detailId],
(err,result)=>{

if(err){
console.log("USER CANCEL ERROR:",err);
return res.status(500).json({message:"Cancel failed"});
}

if(result.affectedRows === 0){
return res.status(400).json({
message:"Order cannot be cancelled after shipping"
});
}

/* 3️⃣ RESTORE STOCK */

const table = item.product_type === "book" ? "books" : "items";

db.query(
`
UPDATE ${table}
SET quantity = quantity + ?
WHERE id = ?
`,
[item.product_quantity, item.product_id],
(err)=>{

if(err){
console.log("Stock restore error:",err);
}

res.json({
message:"Order cancelled successfully"
});

});

});
});
});

/*
==================================================
GET USER ORDERS (FLIPKART STYLE)
==================================================
*/
router.get("/user/:userId", (req, res) => {
  const { userId } = req.params;

  db.query(
    `
  SELECT 
  om.order_id,
  om.invoice_no,
  od.order_detail_id,
  od.order_status,
  om.payment_type,
  om.delivery_date,
  DATE_FORMAT(om.created_on,'%d-%m-%Y') AS order_date,

  od.product_id,
  od.product_name,
  od.product_quantity,
  od.product_type,
  od.total_amount,

  CASE 
    WHEN od.product_type = 'book' THEN b.image
    WHEN od.product_type = 'item' THEN i.image
  END AS product_image

FROM order_master om
JOIN order_details od 
  ON om.order_id = od.order_id

LEFT JOIN books b
  ON od.product_id = b.id AND od.product_type = 'book'

LEFT JOIN items i
  ON od.product_id = i.id AND od.product_type = 'item'

WHERE om.user_id = ?
ORDER BY om.order_id DESC, od.serial_no ASC
    `,
    [userId],
    (err, result) => {
      if (err) {
        console.log("ORDER FETCH ERROR:", err.sqlMessage);
        return res.status(500).json({ message: "Fetch failed" });
      }

      res.json(result);
    }
  );
});

router.get("/admin/new-count", (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM order_master WHERE is_seen = 0",
    (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ count: 0 });
      }
      res.json({ count: result[0].count });
    }
  );
});

router.put("/admin/mark-seen", (req, res) => {
  db.query(
    "UPDATE order_master SET is_seen = 1 WHERE is_seen = 0",
    (err) => {
      if (err) {
        return res.status(500).json({ message: "Error updating" });
      }
      res.json({ message: "Orders marked as seen" });
    }
  );
});

/*
==================================================
GET ORDER INVOICE
==================================================
*/
router.get("/:orderId", (req, res) => {
  const { orderId } = req.params;

  db.query(
    `
  SELECT 
om.order_id,
om.user_id,
om.invoice_no,
om.customer_name,
om.customer_address,
om.customer_phone,
om.payment_type,
om.payment_status,
om.final_amount,
om.delivery_charge,
DATE_FORMAT(om.created_on, '%d-%m-%Y ') AS order_date,

od.serial_no,
od.product_id,
od.product_type,
od.product_name,
od.product_quantity,
od.product_rate,
od.discounted_amount,
od.total_amount,
od.order_status,

CASE
WHEN COUNT(CASE WHEN od.order_status='DELIVERED' THEN 1 END) = COUNT(*)
THEN 'DELIVERED'
ELSE 'PLACED'
END AS invoice_status,

  CASE 
    WHEN od.product_type = 'book' THEN b.image
    WHEN od.product_type = 'item' THEN i.image
  END AS product_image

FROM order_master om
JOIN order_details od 
  ON om.order_id = od.order_id
LEFT JOIN books b 
  ON od.product_id = b.id AND od.product_type = 'book'
LEFT JOIN items i 
  ON od.product_id = i.id AND od.product_type = 'item'
WHERE om.order_id = ?
GROUP BY od.order_detail_id
ORDER BY od.serial_no

    `,
    [orderId],
    (err, result) => {
      if (err) {
        console.error("INVOICE FETCH ERROR:", err.sqlMessage);
        return res.status(500).json({ message: "Invoice fetch failed" });
      }

      if (!result.length) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(result);
    }
  );
});




router.get("/user-summary/:userId",(req,res)=>{

const { userId } = req.params;

db.query(

`
SELECT
om.order_id,
om.customer_name,
om.customer_phone,
COUNT(od.order_detail_id) AS total_items,
GROUP_CONCAT(od.product_name SEPARATOR '||') AS products

FROM order_master om
JOIN order_details od
ON om.order_id = od.order_id

WHERE om.user_id = ?

GROUP BY om.order_id

ORDER BY om.order_id DESC
`,
[userId],
(err,result)=>{

if(err){
console.log(err);
return res.status(500).json([]);
}

res.json(result);

});

});

router.get("/admin/dashboard-data", async (req, res) => {
  try {
    // 1️⃣ Recent 5 Orders
    const [recentOrders] = await db.promise().query(`
      SELECT order_id, invoice_no, final_amount, created_on
      FROM order_master
      ORDER BY order_id DESC
      LIMIT 5
    `);

    // 2️⃣ Today's Total Sales
    const [todaySales] = await db.promise().query(`
      SELECT SUM(final_amount) AS total
      FROM order_master
      WHERE DATE(created_on) = CURDATE()
    `);

    // 3️⃣ Low Stock Books
   const [lowBooks] = await db.promise().query(`
SELECT 
id,
name,
quantity,
'Books' AS main_category,
category AS sub_category,
'book' AS product_type
FROM books
WHERE quantity <= 5
`);

    // 4️⃣ Low Stock Items
    const [lowItems] = await db.promise().query(`
SELECT 
id,
name,
quantity,
main_category,
sub_category,
item_type AS product_type
FROM items
WHERE quantity <= 5
`);

    res.json({
      recentOrders,
      todayTotal: todaySales[0].total || 0,
      lowStock: [...lowBooks, ...lowItems],
    });

  } catch (err) {
    console.log("Dashboard Data Error:", err);
    res.status(500).json({ message: "Dashboard error" });
  }
});
//low stock 

router.get("/admin/low-stock", async (req, res) => {
  try {

    const { search } = req.query;

    let bookFilter = "";
    let itemFilter = "";
    let values = [];

    if (search) {

  const s = `%${search.toLowerCase()}%`;

  bookFilter = `
  AND (
    LOWER(name) LIKE ?
    OR LOWER(category) LIKE ?
    OR LOWER('book') LIKE ?
  )`;

  itemFilter = `
  AND (
    LOWER(name) LIKE ?
    OR LOWER(main_category) LIKE ?
    OR LOWER(sub_category) LIKE ?
    OR LOWER(item_type) LIKE ?
  )`;

  values = [s, s, s, s, s, s, s];
}
    /* BOOKS */
    const [books] = await db.promise().query(
      `
      SELECT 
  id,

  /* 🔥 BETTER NAME */
  CONCAT(name, ' (', category, ')') AS name,

  quantity,
  'Books' AS main_category,
  category AS sub_category,
  'book' AS product_type

FROM books
WHERE quantity <= 5
AND is_active = TRUE
      ${bookFilter}
      `,
      search ? values.slice(0,3) : []
    );

    /* ITEMS */
    const [items] = await db.promise().query(
      `
     SELECT 
  id,

  /* 🔥 FIXED NAME */
  CONCAT(
    COALESCE(brand, ''),
    ' ',
    COALESCE(item_type, '')
  ) AS name,

  quantity,
  main_category,
  sub_category,
  'item' AS product_type

FROM items
WHERE quantity <= 5
AND is_active = TRUE
      ${itemFilter}
      `,
      search ? values.slice(3) : []
    );

    res.json([...books, ...items]);

  } catch (err) {
    console.log("Low stock search error:", err);
    res.status(500).json([]);
  }
});

/*
=====================================
ADMIN - GET ALL ORDER DETAILS
=====================================
*/
router.get("/admin/all-orders", (req, res) => {

  db.query(
    `
    SELECT 
      om.order_id,
      om.invoice_no,
      om.user_id,
      om.order_status,
      om.final_amount,

      /* SHIPMENT FIELDS */
      odsh.courier_partner,
      odsh.tracking_number,
      odsh.pickup_date,
      odsh.expected_delivery_date,

      DATE_FORMAT(om.created_on,'%d-%m-%Y') AS order_date,

      GROUP_CONCAT(DISTINCT od.product_name SEPARATOR '||') AS products,

      /* DISPATCH FIELDS */
      odsp.packed_by,
      odsp.verified_by,
      odsp.package_weight,
      odsp.no_of_packages,
      odsp.delivery_remark,

      /* PACKED COMPLETE CHECK */
      (
        odsp.packed_by IS NOT NULL AND
        odsp.verified_by IS NOT NULL AND
        odsp.package_weight IS NOT NULL AND
        odsp.no_of_packages IS NOT NULL
      ) AS packed_complete,

      /* SHIPPED COMPLETE CHECK */
      (
        odsh.courier_partner IS NOT NULL AND
        odsh.tracking_number IS NOT NULL AND
        odsh.pickup_date IS NOT NULL AND
        odsh.expected_delivery_date IS NOT NULL
      ) AS shipped_complete,

      /* DYNAMIC STATUS LABEL */
      CASE
        WHEN om.order_status = 'SHIPPED' THEN 'SHIPPED'
        WHEN om.order_status = 'DELIVERED' THEN 'DELIVERED'
        WHEN om.order_status = 'CANCELLED' THEN 'CANCELLED'

        /* FULL PACKED */
        WHEN odsp.packed_by IS NOT NULL 
         AND odsp.verified_by IS NOT NULL 
         AND odsp.package_weight IS NOT NULL 
         AND odsp.no_of_packages IS NOT NULL
        THEN 'PACKED'

        /* PARTIAL PACKED */
        WHEN odsp.no_of_packages IS NOT NULL 
        THEN CONCAT('Packages: ', odsp.no_of_packages)

        WHEN odsp.package_weight IS NOT NULL 
        THEN CONCAT('Weight: ', odsp.package_weight)

        WHEN odsp.verified_by IS NOT NULL 
        THEN CONCAT('Verified By: ', odsp.verified_by)

        WHEN odsp.packed_by IS NOT NULL 
        THEN CONCAT('Packed By: ', odsp.packed_by)

        /* PARTIAL SHIPPED */
       WHEN odsh.expected_delivery_date IS NOT NULL
THEN CONCAT('Expected: ', odsh.expected_delivery_date)

        WHEN odsh.pickup_date IS NOT NULL
        THEN CONCAT('Pickup: ', odsh.pickup_date)
        WHEN odsh.tracking_number IS NOT NULL
    THEN CONCAT('Tracking: ', odsh.tracking_number)

        WHEN odsh.courier_partner IS NOT NULL
        THEN CONCAT('Courier: ', odsh.courier_partner)

        ELSE om.order_status
      END AS dynamic_status

    FROM order_master om

    JOIN order_details od
    ON om.order_id = od.order_id

    LEFT JOIN order_dispatch odsp
    ON om.order_id = odsp.order_id

    LEFT JOIN order_shipment odsh
    ON om.order_id = odsh.order_id

    GROUP BY om.order_id

    ORDER BY om.order_id DESC
    `,
    (err, result) => {

      if (err) {
        console.log("ALL ORDERS ERROR:", err);
        return res.status(500).json([]);
      }

      res.json(result);
    }
  );

});

/*
=====================================
ADMIN - GET TODAY ORDERS
=====================================
*/
router.get("/admin/today-orders", (req, res) => {

  db.query(
    `
    SELECT 
      om.order_id,
      om.invoice_no,
      om.user_id,
      u.name AS customer_name,
      om.final_amount,
      om.order_status,
      DATE_FORMAT(om.created_on,'%d-%m-%Y') AS placed_date,

      GROUP_CONCAT(od.product_name SEPARATOR ', ') AS products

    FROM order_master om

    JOIN users u ON om.user_id = u.id
    JOIN order_details od ON om.order_id = od.order_id

    WHERE DATE(om.created_on) = CURDATE()

    GROUP BY om.order_id

    ORDER BY om.order_id DESC
    `,
    (err, result) => {

      if (err) {
        console.log("TODAY ORDERS ERROR:", err);
        return res.status(500).json([]);
      }

      res.json(result);
    }
  );

});

/*
=====================================
ADMIN - GET ALL INVOICES
=====================================
*/
router.get("/admin/all-invoices", (req, res) => {

db.query(
`
SELECT
  om.order_id,
  om.invoice_no,
  om.user_id,
  u.name AS customer_name,

  /* ✅ FINAL AMOUNT DIRECT */
  om.final_amount,

  DATE_FORMAT(om.created_on,'%d-%m-%Y') AS order_date

FROM order_master om

JOIN users u
ON om.user_id = u.id

/* ❌ REMOVE order_details JOIN (NOT NEEDED) */

/* ✅ ONLY FULLY DELIVERED ORDERS */
WHERE om.order_status = 'DELIVERED'

ORDER BY om.order_id DESC
`,
(err,result)=>{

if(err){
console.log("ALL INVOICES ERROR:",err);
return res.status(500).json({message:"Fetch failed"});
}

res.json(result);

});

});

/*
=====================================
ADMIN - TODAY DELIVERED ORDERS
=====================================
*/
router.get("/admin/today-delivered", (req, res) => {

  db.query(
    `
    SELECT 
      om.order_id,
      om.invoice_no,
      om.user_id,
      u.name AS customer_name,
      om.final_amount

    FROM order_master om

    JOIN users u ON om.user_id = u.id

    WHERE 
      om.order_status = 'DELIVERED'
      AND DATE(om.delivered_date) = CURDATE()

    ORDER BY om.order_id DESC
    `,
    (err, result) => {

      if (err) {
        console.log("TODAY DELIVERED ERROR:", err);
        return res.status(500).json([]);
      }

      res.json(result);
    }
  );

});
/*
=====================================
ADMIN - TODAY DELIVERED SUMMARY
=====================================
*/
router.get("/admin/today-summary", (req, res) => {

  db.query(
    `
    SELECT
      COUNT(*) AS delivered_orders,
      COALESCE(SUM(final_amount),0) AS delivered_sales

    FROM order_master

    WHERE
      order_status = 'DELIVERED'
      AND DATE(delivered_date) = CURDATE()
    `,
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({});
      }

      res.json(result[0]);
    }
  );

});

router.post("/admin/add-tracking", (req,res)=>{

const { orderId, status, location, updatedBy } = req.body;

db.query(
`INSERT INTO order_tracking
(order_id,status,location,updated_by)
VALUES (?,?,?,?)`,
[orderId,status,location,updatedBy],
(err)=>{

if(err){
console.log("Tracking insert error:",err);
return res.status(500).json({message:"Tracking update failed"});
}

res.json({message:"Tracking updated successfully"});

});

});

router.get("/tracking/:orderId",(req,res)=>{

const { orderId } = req.params;

db.query(
`SELECT
status,
location,
updated_by,
DATE_FORMAT(created_at,'%d %b') AS time,
created_at,

CASE
WHEN status='Order Placed' THEN 1

WHEN status LIKE 'Packed By:%' THEN 2
WHEN status LIKE 'Verified By:%' THEN 3
WHEN status LIKE 'Weight:%' THEN 4
WHEN status LIKE 'Packages:%' THEN 5

WHEN status='Packed' THEN 6

WHEN status LIKE 'Courier:%' THEN 7
WHEN status LIKE 'Tracking:%' THEN 8

-- ✅ only latest pickup shown
WHEN status LIKE 'Pickup:%' THEN 9

WHEN status LIKE 'Expected:%' THEN 10

WHEN status='Shipped' THEN 11
WHEN status='Delivered' THEN 12

ELSE 99
END AS sort_order

FROM order_tracking
WHERE order_id=?
AND NOT (
status LIKE 'Pickup:%'
AND id NOT IN (
SELECT MAX(id)
FROM order_tracking
WHERE order_id=? AND status LIKE 'Pickup:%'
)
)

ORDER BY sort_order ASC, created_at ASC
`,
[orderId, orderId],
(err,result)=>{

if(err){
console.log("Tracking fetch error:",err);
return res.status(500).json([]);
}

res.json(result);

});

});


router.post("/admin/save-dispatch", (req, res) => {

  const {
    orderId,
    packedBy,
    verifiedBy,
    packageWeight,
    noOfPackages,
    deliveryRemark
  } = req.body;

  if (!orderId) {
    return res.status(400).json({ message: "Order ID required" });
  }

  // helper function to insert tracking safely (no duplicates)
  const insertTrackingIfNotExists = (statusText) => {

    db.query(
      `SELECT id FROM order_tracking WHERE order_id=? AND status=?`,
      [orderId, statusText],
      (err, rows) => {

        if (!err && rows.length === 0) {

          db.query(
            `INSERT INTO order_tracking 
            (order_id,status,location,updated_by)
            VALUES (?,?,?,?)`,
            [orderId, statusText, "Dispatch Center", "Admin"]
          );

        }

      }
    );

  };


  // 1️⃣ CHECK IF RECORD EXISTS
  db.query(
    "SELECT * FROM order_dispatch WHERE order_id=?",
    [orderId],
    (err, result) => {

      if (err) {
        console.log("Dispatch check error:", err);
        return res.status(500).json({ message: "Check failed" });
      }

      // =====================================================
      // 2️⃣ UPDATE EXISTING RECORD
      // =====================================================

      if (result.length > 0) {

        let updates = [];
        let values = [];

        if (packedBy) {
          updates.push("packed_by=?");
          values.push(packedBy);
          insertTrackingIfNotExists(`Packed By: ${packedBy}`);
        }

        if (verifiedBy) {
          updates.push("verified_by=?");
          values.push(verifiedBy);
          insertTrackingIfNotExists(`Verified By: ${verifiedBy}`);
        }

        if (packageWeight) {
          updates.push("package_weight=?");
          values.push(packageWeight);
          insertTrackingIfNotExists(`Weight: ${packageWeight}`);
        }

       if (noOfPackages) {
  updates.push("no_of_packages=?");
  values.push(noOfPackages);

  insertTrackingIfNotExists(`Packages: ${noOfPackages}`);

  // ✅ insert final PACKED only if all fields exist
 if (
  (packedBy || result[0].packed_by) &&
  (verifiedBy || result[0].verified_by) &&
  (packageWeight || result[0].package_weight) &&
  (noOfPackages || result[0].no_of_packages)
) {
  insertTrackingIfNotExists("Packed");
}
}

        if (deliveryRemark) {
          updates.push("delivery_remark=?");
          values.push(deliveryRemark);
        }

        if (updates.length === 0) {
          return res.json({ message: "Nothing to update" });
        }

        const query = `
          UPDATE order_dispatch
          SET ${updates.join(", ")}
          WHERE order_id=?
        `;

        values.push(orderId);

        db.query(query, values, (err) => {

          if (err) {
            console.log("Dispatch update error:", err);
            return res.status(500).json({ message: "Update failed" });
          }

          return res.json({ message: "Updated successfully" });

        });

      }

      

      // =====================================================
      // 3️⃣ INSERT FIRST TIME RECORD
      // =====================================================

     else {

  db.query(
    `INSERT INTO order_dispatch
    (order_id, packed_by, verified_by, package_weight, no_of_packages, delivery_remark)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [
      orderId,
      packedBy || null,
      verifiedBy || null,
      packageWeight || null,
      noOfPackages || null,
      deliveryRemark || null
    ],
    (err) => {

      if (err) {
        console.log("Dispatch insert error:", err);
        return res.status(500).json({ message: "Insert failed" });
      }

      if (packedBy)
        insertTrackingIfNotExists(`Packed By: ${packedBy}`);

      if (verifiedBy)
        insertTrackingIfNotExists(`Verified By: ${verifiedBy}`);

      if (packageWeight)
        insertTrackingIfNotExists(`Weight: ${packageWeight}`);

    if (noOfPackages) {
  insertTrackingIfNotExists(`Packages: ${noOfPackages}`);

  if (packedBy && verifiedBy && packageWeight) {
    insertTrackingIfNotExists("Packed");
  }
}

      return res.json({ message: "Saved successfully" });

    }
  );
}
 }
  );

});



router.get("/admin/dispatch/:orderId", (req, res) => {

  const { orderId } = req.params;

  db.query(
    "SELECT * FROM order_dispatch WHERE order_id=?",
    [orderId],
    (err, result) => {

      if (err) {
        return res.status(500).json({});
      }

      res.json(result[0] || {});
    }
  );

});

router.post("/admin/save-shipment", (req, res) => {

  const {
    orderId,
    courierPartner,
    trackingNumber,
    pickupDate,
    expectedDeliveryDate
  } = req.body;

  if (!orderId) {
    return res.status(400).json({ message: "Order ID required" });
  }

 const insertTrackingIfNotExists = (statusText) => {

  db.query(
    `SELECT id FROM order_tracking WHERE order_id=? AND status=?`,
    [orderId, statusText],
    (err, rows) => {

      if (!err && rows.length === 0) {

        db.query(
          `INSERT INTO order_tracking
          (order_id,status,location,updated_by)
          VALUES (?,?,?,?)`,
          [orderId, statusText, "Shipping Center", "Admin"]
        );

      }

    }
  );

};


  db.query(
    "SELECT * FROM order_shipment WHERE order_id=?",
    [orderId],
    (err, result) => {

      if (err) {
        return res.status(500).json({ message: "Check failed" });
      }


      if (result.length > 0) {

        let updates = [];
        let values = [];

        if (courierPartner) {
          updates.push("courier_partner=?");
          values.push(courierPartner);
          insertTrackingIfNotExists(`Courier: ${courierPartner}`);
        }

        if (trackingNumber) {
          updates.push("tracking_number=?");
          values.push(trackingNumber);
       insertTrackingIfNotExists(`Tracking: ${trackingNumber}`);
        }

        if (pickupDate) {

  const cleanPickupDate = pickupDate.split("T")[0];

  updates.push("pickup_date=?");
  values.push(cleanPickupDate);

  insertTrackingIfNotExists(`Pickup: ${cleanPickupDate}`);
}

        if (expectedDeliveryDate) {
          updates.push("expected_delivery_date=?");
          values.push(expectedDeliveryDate);
          insertTrackingIfNotExists(`Expected: ${expectedDeliveryDate}`);
        }

        if (updates.length === 0) {
          return res.json({ message: "Nothing to update" });
        }

        const query = `
          UPDATE order_shipment
          SET ${updates.join(", ")}
          WHERE order_id=?
        `;

        values.push(orderId);

        db.query(query, values, () => {

          res.json({ message: "Shipment updated successfully" });

        });

      }


      else {

        db.query(
          `INSERT INTO order_shipment
          (order_id,courier_partner,tracking_number,pickup_date,expected_delivery_date)
          VALUES (?,?,?,?,?)`,
          [
            orderId,
            courierPartner || null,
            trackingNumber || null,
            pickupDate || null,
            expectedDeliveryDate || null
          ],
          () => {

            if(courierPartner)
insertTrackingIfNotExists(`Courier: ${courierPartner}`);

if (trackingNumber && trackingNumber.trim() !== "")
insertTrackingIfNotExists(`Tracking: ${trackingNumber}`);

if (pickupDate && pickupDate !== "Invalid date") {

  const cleanPickupDate = pickupDate.split("T")[0];

  insertTrackingIfNotExists(`Pickup: ${cleanPickupDate}`);
}

if (expectedDeliveryDate && expectedDeliveryDate !== "Invalid date")
insertTrackingIfNotExists(`Expected: ${expectedDeliveryDate}`);

            res.json({ message: "Shipment saved successfully" });

          }
        );

      }

    }
  );

});

router.get("/admin/shipment/:orderId", (req, res) => {

  const { orderId } = req.params;

  db.query(
    "SELECT * FROM order_shipment WHERE order_id=?",
    [orderId],
    (err, result) => {

      if (err) {
        return res.status(500).json({});
      }

      res.json(result[0] || {});
    }
  );

});

module.exports = router;