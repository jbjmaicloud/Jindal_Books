const mysql = require("mysql2");

const db = mysql.createPool({
  host: "svr-securityupdate.mysql.database.azure.com",
  user: "update_master",
  password: "P@ssw0rdIsNOTs@fe!2025",
  database: "jindal_books",
  port: 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ssl: {
    rejectUnauthorized: false
  }
});

// Test connection
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Azure MySQL Connection Failed:", err);
  } else {
    console.log("✅ Connected to Azure MySQL Database");
    connection.release();
  }
});

module.exports = db;