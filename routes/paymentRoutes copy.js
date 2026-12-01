const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Create Midtrans transaction
router.post("/checkout", paymentController.createSnapTransaction);

router.get("/invoice/:orderId", async (req, res) => {
  const orderId = req.params.orderId;
  const invoicePath = path.join(
    __dirname,
    "../public/invoices",
    `${orderId}.pdf`
  );

  if (!fs.existsSync(invoicePath)) {
    return res
      .status(404)
      .json({ message: "Invoice not found", invoicePath: invoicePath });
  }

  res.json({
    invoiceUrl: `${process.env.BASE_URL}/invoices/${orderId}.pdf`,
  });
});

// Handle Midtrans webhook
router.post("/midtrans-notify", paymentController.midtransNotification);

module.exports = router;
