const express = require("express");
const router = express.Router();
const guestBookController = require("../controllers/guestBookController");

// GET all guestbook entries sorted by newest
router.get("/", guestBookController.getAllGuestBook);

module.exports = router;
