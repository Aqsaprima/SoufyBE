const GuestBook = require("../models/GuestBook");
const Account = require("../models/Account");

// ==========================
// 📖 GET ALL GUESTBOOK ENTRIES SORTED BY NEWEST
// ==========================
exports.getAllGuestBook = async (req, res) => {
  try {
    const entries = await GuestBook.find()
      .populate("idAccount", "name email") // optional: include account info
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      message: "GuestBook entries fetched successfully",
      entries,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
