const { createServer } = require("http");
const { Server } = require("socket.io");
const { authenticateSessionToken } = require("./middleware/requireAuth");

const express = require("express");

const mainRouter = require("./routes/index");

const app = express();
const PORT = 3001;

const httpServer = createServer(app);
const io = new Server(httpServer);
app.set("io", io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    const userId = await authenticateSessionToken(token);

    if (!userId) {
      return next(new Error("Unauthorized user"));
    }

    socket.data.userId = userId;

    return next();
  } catch (error) {
    console.error("Socket authentication failed", error);

    return next(new Error("Server error"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.userId;
  const roomName = `user:${userId}`;

  socket.join(roomName);

  console.log("Joined room:", roomName);
  console.log("Connected user:", socket.data.userId);

  socket.on("disconnect", () => {
    console.log("Disconnected user:", socket.data.userId);
  });
});

app.use(express.json());

app.use("/", mainRouter);

httpServer.listen(PORT, () => {
  console.log(`App is listening on Port: ${PORT}`);
});
