const express = require("express");
const router = express.Router();
const storeController = require("../controllers/storeController");

// Create a store
router.post("/", storeController.createStore);

// Delete store
router.delete("/:id", storeController.deleteStore);

// Get stores by status
router.get("/status", storeController.getStoresByStatus);
router.get("/status/:status", storeController.getStoresByStatus);

// GET all stores
router.get("/", storeController.getAllStores);

// Update store status
router.put("/:id/status", storeController.updateStoreStatus);

module.exports = router;
