const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");

// CRUD
router.post("/", cartController.createCart);
router.delete("/:id", cartController.deleteCart);
router.get("/account/:accountId", cartController.getCartsByAccountId);
router.get("/grouped", cartController.getAllCartsGroupedByAccount);
router.put("/:idCart/quantity", cartController.updateCartQuantity);

module.exports = router;
