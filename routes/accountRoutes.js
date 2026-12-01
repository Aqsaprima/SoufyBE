const express = require("express");
const router = express.Router();
const accountController = require("../controllers/accountController");

// CRUD
router.post("/", accountController.createAccount);
router.get("/", accountController.getAllAccounts);
router.get("/:id", accountController.getAccountById);
router.put("/:id", accountController.updateAccount);
router.delete("/:id", accountController.deleteAccount);

// Auth
router.post("/login", accountController.login);

module.exports = router;
