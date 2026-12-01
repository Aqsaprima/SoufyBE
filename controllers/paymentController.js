const midtransClient = require("midtrans-client");
const Cart = require("../models/Cart");
const Account = require("../models/Account");
const nodemailer = require("nodemailer");
const { generateInvoice } = require("../utils/invoiceGenerator");

// ==========================
// 🏦 MIDTRANS CONFIG
// ==========================
const core = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

// ==========================
// ✉️ EMAIL CONFIG
// ==========================
const transporter = nodemailer.createTransport({
  service: "gmail", // change to your mail provider if needed
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ==========================
// 🧾 SEND INVOICE EMAIL
// ==========================
const sendInvoiceEmail = async (accountId, order) => {
  const account = await Account.findById(accountId);
  if (!account) return;

  const mailOptions = {
    from: '"Soufy Store" <no-reply@soufy.com>',
    to: account.email,
    subject: "Soufy Payment Invoice",
    html: `
      <h2>Thank you for your purchase, ${account.name}!</h2>
      <p>Your order <b>${order.order_id}</b> has been successfully paid.</p>
      <p>Total: Rp ${order.gross_amount}</p>
      <p>Status: <b>${order.transaction_status}</b></p>
      <p>We hope you enjoy your new audio gear 🎧</p>
      <hr>
      <small>This is an automated message from Soufy.</small>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// ==========================
// 💳 CREATE SNAP TRANSACTION
// ==========================
exports.createSnapTransaction = async (req, res) => {
  try {
    const { accountId, items, grossAmount, email, firstName } = req.body;

    if (!accountId || !grossAmount || !items)
      return res.status(400).json({ message: "Missing required fields" });

    const orderId = `SOUFY-${Date.now()}-${accountId}`;

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount,
      },
      customer_details: {
        first_name: firstName || "Customer",
        email: email || "noemail@soufy.com",
      },
      item_details: items.map((item) => ({
        id: item.idProduct._id,
        price: item.idProduct.price,
        quantity: item.quantity,
        name: item.idProduct.name,
      })),
    };

    const transaction = await snap.createTransaction(parameter);

    res.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
      order_id: orderId,
    });
  } catch (err) {
    console.error("❌ Midtrans transaction error:", err);
    res
      .status(500)
      .json({ message: "Failed to create transaction", error: err.message });
  }
};

// ==========================
// 📦 HANDLE MIDTRANS WEBHOOK
// ==========================
exports.midtransNotification = async (req, res) => {
  try {
    const notification = req.body;
    const statusResponse = await core.transaction.notification(notification);

    const { order_id, transaction_status } = statusResponse;

    console.log(
      `🔔 Midtrans Notification: ${order_id} - ${transaction_status}`
    );

    // 👉 Extract accountId from order_id
    const parts = order_id.split("-");
    const accountId = parts[2]; // accountId appended during checkout

    if (!accountId) {
      throw new Error("Account ID missing in order_id");
    }

    // 👉 Get account by ID
    const account = await Account.findById(accountId);
    if (!account) {
      throw new Error("Account not found for Midtrans order");
    }

    if (
      transaction_status === "capture" ||
      transaction_status === "settlement"
    ) {
      // Get the user's cart before deleting it
      const cartItems = await Cart.find({ idAccount: account._id }).populate(
        "idProduct"
      );

      // Delete cart
      await Cart.deleteMany({ idAccount: account._id });

      // Generate invoice PDF
      const invoicePath = await generateInvoice(
        order_id,
        account,
        cartItems,
        statusResponse.gross_amount
      );

      const invoiceUrl = `${process.env.SERVER_URL}/public/invoices/${order_id}.pdf`;

      return res.status(200).json({
        message: "Payment processed",
        invoiceUrl,
      });
    }

    res.status(200).json({ message: "OK" });
  } catch (err) {
    console.error("❌ Midtrans Notification Error:", err);
    res.status(500).json({ message: "Error handling notification" });
  }
};
