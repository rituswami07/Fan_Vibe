const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();
const server = http.createServer(app);

// ✅ CORS fix — must be BEFORE routes
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(cors({ origin: "*" }));
app.use(express.json());

// Socket.io
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/users", require("./routes/users"));
app.use("/api/chat", require("./routes/chat"));

// Test route
app.get("/", (req, res) => {
  res.json({ message: "FanVibe Backend is running! 🚀" });
});

// Socket.io
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  socket.on("join_room", (roomId) => socket.join(roomId));
  socket.on("send_message", (data) =>
    io.to(data.roomId).emit("receive_message", data),
  );
  socket.on("typing", (data) =>
    socket.to(data.roomId).emit("user_typing", data),
  );
  socket.on("disconnect", () => console.log("User disconnected:", socket.id));
});

const PORT = process.env.PORT || 5000;

// Start server first
server.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on port ${PORT}`);
});

// Connect MongoDB
mongoose;
// .connect(process.env.MONGO_URI, {
//   tls: true,
//   tlsAllowInvalidCertificates: true,
// })
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected!");
  })
  .catch((err) => {
    console.log("❌ MongoDB error:", err);
  });

process.on("uncaughtException", (err) => {
  console.log("CRASH:", err);
});

process.on("unhandledRejection", (err) => {
  console.log("PROMISE ERROR:", err);
});
