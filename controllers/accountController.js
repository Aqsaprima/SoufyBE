const Account = require("../models/Account");
const jwt = require("jsonwebtoken");
const Store = require("../models/Store");
const GuestBook = require("../models/GuestBook");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// ==========================
// 📋 CREATE NEW ACCOUNT
// ==========================
exports.createAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await Account.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered." });

    const account = new Account({ name, email, password, role });
    await account.save();

    res.status(201).json({
      message: "Account created successfully.",
      account,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to create account", error: err.message });
  }
};

// ==========================
// 📚 GET ALL ACCOUNTS
// ==========================
exports.getAllAccounts = async (req, res) => {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch accounts", error: err.message });
  }
};

// ==========================
// 🔍 GET ACCOUNT BY ID
// ==========================
exports.getAccountById = async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) return res.status(404).json({ message: "Account not found" });
    res.json(account);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error retrieving account", error: err.message });
  }
};

// ==========================
// ✏️ UPDATE ACCOUNT
// ==========================
exports.updateAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const account = await Account.findById(req.params.id);

    if (!account) return res.status(404).json({ message: "Account not found" });

    if (name) account.name = name;
    if (email) account.email = email;
    if (password) account.password = password;
    if (role) account.role = role;

    await account.save();
    res.json({ message: "Account updated successfully", account });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating account", error: err.message });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const deleted = await Account.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Account not found" });
    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting account", error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const account = await Account.findOne({ email });

    if (!account)
      return res.status(404).json({ message: "Invalid email or password" });

    const isMatch = await account.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid email or password" });

    // 🔍 Check if this account has a store
    const store = await Store.findOne({ idAccount: account._id });
    const hasStore = !!store;

    const token = jwt.sign(
      { id: account._id, role: account.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    // ==============================
    // Add entry to GuestBook
    // ==============================
    const now = new Date();
    const guestBookEntry = new GuestBook({
      idGuestBook: Date.now().toString(), // or nanoid()
      idAccount: account._id,
      day: now.getDate(),
      month: now.getMonth() + 1, // JS months are 0-indexed
      year: now.getFullYear(),
    });
    await guestBookEntry.save();

    res.json({
      message: "Login successful",
      token,
      account: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: account.role,
        hasStore,
        storeId: hasStore ? store._id : null,
        storeName: hasStore ? store.name : null,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error during login", error: err.message });
  }
};
