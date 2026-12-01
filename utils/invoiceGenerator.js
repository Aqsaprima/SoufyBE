const PDFDocument = require("pdfkit");
const fs = require("fs");
const os = require("os");
const path = require("path");

/** Returns a writable directory for generated invoice PDFs (tmp on Vercel, local public/invoices otherwise). */
function getInvoicesDir() {
  return process.env.VERCEL
    ? path.join(os.tmpdir(), "invoices")
    : path.join(__dirname, "../public/invoices");
}

exports.getInvoicesDir = getInvoicesDir;

exports.generateInvoice = async (orderId, account, items, totalAmount) => {
  return new Promise((resolve, reject) => {
    try {
      const invoicePath = path.join(getInvoicesDir(), `${orderId}.pdf`);

      // Ensure folder exists
      if (!fs.existsSync(path.dirname(invoicePath))) {
        fs.mkdirSync(path.dirname(invoicePath), { recursive: true });
      }

      const doc = new PDFDocument({ margin: 40 });

      const stream = fs.createWriteStream(invoicePath);
      doc.pipe(stream);

      // =============================
      // OPTIONAL LOGO (Add later)
      // =============================
      // if (fs.existsSync("logo.png")) {
      //   doc.image("logo.png", 40, 20, { width: 80 });
      // }

      doc.fontSize(22).text("Soufy Invoice", { align: "center" });
      doc.moveDown();

      doc.fontSize(14).text(`Order ID: ${orderId}`);
      doc.text(`Customer: ${account.name}`);
      doc.text(`Email: ${account.email}`);
      doc.text(`Date: ${new Date().toLocaleString()}`);
      doc.moveDown();

      // ================
      // ITEMS TABLE
      // ================
      doc.fontSize(16).text("Items:", { underline: true });
      doc.moveDown(0.5);

      items.forEach((item, index) => {
        doc
          .fontSize(12)
          .text(
            `${index + 1}. ${item.idProduct.name} x${item.quantity} — Rp ${
              item.idProduct.price
            }`
          );
      });

      doc.moveDown();
      doc.fontSize(16).text(`Total Amount: Rp ${totalAmount}`, {
        align: "right",
      });

      doc.end();

      stream.on("finish", () => resolve(invoicePath));
      stream.on("error", reject);
    } catch (err) {
      reject(err);
    }
  });
};
