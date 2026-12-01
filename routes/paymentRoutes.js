const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Create Midtrans transaction
router.post("/checkout", paymentController.createSnapTransaction);

// Download invoice PDF
router.get("/invoice/:orderId/download", (req, res) => {
  const orderId = req.params.orderId;
  const invoicePath = path.join(
    __dirname,
    "../public/invoices",
    `${orderId}.pdf`
  );

  if (!fs.existsSync(invoicePath)) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  res.download(invoicePath, `${orderId}.pdf`, (err) => {
    if (err) {
      console.error("Error downloading invoice:", err);
      res.status(500).json({ message: "Failed to download invoice" });
    }
  });
});

// Handle Midtrans webhook
router.post("/midtrans-notify", paymentController.midtransNotification);

module.exports = router;
