const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({

  destination: (req, file, cb) => {

    let folder = "uploads/books";

    if (req.baseUrl.includes("stationery")) {
  folder = "uploads/items";
}

    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    cb(null, folder);
  },

  filename: (req, file, cb) => {

    const ext = path.extname(file.originalname);

    const safeName = file.originalname
      .replace(ext, "")
      .toLowerCase()
      .replace(/\s+/g, "-");

    cb(null, safeName + ext);

  }

});

const upload = multer({ storage });

module.exports = upload;