require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// ======================
// ⚙️ MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());

// ======================
// 🧠 REQUEST LOGGER
// ======================
app.use((req, res, next) => {
  console.log(`📩 ${req.method} ${req.url}`);
  next();
});

// ======================
// 🗄️ DATABASE
// ======================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🟢 MongoDB Atlas connected"))
  .catch(err => console.log("🔴 MongoDB error:", err.message));

// ======================
// 📦 MODEL
// ======================
const MessageSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  message: String,
  isDeleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Message = mongoose.model("Message", MessageSchema);

// ======================
// 🏠 TEST ROUTE
// ======================
app.get("/", (req, res) => {
  res.send("📡 Hexagon API is running...");
});

// ======================
// ➕ CREATE MESSAGE
// ======================
app.post("/api/messages", async (req, res) => {
  try {
    const msg = await Message.create(req.body);

    res.json({
      success: true,
      message: "Message sent successfully",
      data: msg
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// ======================
// 📥 GET ACTIVE MESSAGES
// ======================
app.get("/api/messages", async (req, res) => {
  try {
    const msgs = await Message.find({ isDeleted: false }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: msgs
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages"
    });
  }
});

// ======================
// 🗑️ MOVE TO RECYCLE BIN (SOFT DELETE)
// ======================
app.delete("/api/messages/:id", async (req, res) => {
  try {
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!msg) {
      return res.status(404).json({
        success: false,
        message: "Message not found"
      });
    }

    res.json({
      success: true,
      message: "Moved to recycle bin"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Delete failed"
    });
  }
});

// ======================
// ♻️ GET RECYCLE BIN
// ======================
app.get("/api/recycle-bin", async (req, res) => {
  try {
    const msgs = await Message.find({ isDeleted: true }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: msgs
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Failed to load recycle bin"
    });
  }
});

// ======================
// ♻️ RESTORE MESSAGE
// ======================
app.put("/api/messages/restore/:id", async (req, res) => {
  try {
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    );

    if (!msg) {
      return res.status(404).json({
        success: false,
        message: "Message not found"
      });
    }

    res.json({
      success: true,
      message: "Message restored"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Restore failed"
    });
  }
});

// ======================
// 💀 PERMANENT DELETE
// ======================
app.delete("/api/messages/permanent/:id", async (req, res) => {
  try {
    const msg = await Message.findByIdAndDelete(req.params.id);

    if (!msg) {
      return res.status(404).json({
        success: false,
        message: "Message not found"
      });
    }

    res.json({
      success: true,
      message: "Permanently deleted"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Permanent delete failed"
    });
  }
});

// ======================
// 🚀 START SERVER
// ======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("🚀 Server running on port", PORT);
});