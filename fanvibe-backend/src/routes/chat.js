const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Message = require("../models/Message");

// Get messages for a room
router.get("/:roomId", auth, async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .populate("sender", "name username avatar")
      .sort({ createdAt: 1 })
      .limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Save message
router.post("/", auth, async (req, res) => {
  try {
    const { roomId, text } = req.body;
    const message = await Message.create({
      roomId,
      sender: req.user.id,
      text,
    });
    const populated = await message.populate("sender", "name username avatar");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
