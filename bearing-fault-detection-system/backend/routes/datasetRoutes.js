
const express = require("express");
const multer = require("multer");

const {
    uploadDataset
} = require("../controllers/datasetController");

const router = express.Router();


// ==========================================
// Temporary file storage
// ==========================================

const upload = multer({
    dest: "uploads/"
});


// ==========================================
// Multiple Dataset Upload
// Maximum: 20 files
// ==========================================

router.post(
    "/upload",
    upload.array("files", 20),
    uploadDataset
);


module.exports = router;

