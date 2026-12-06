
import express from 'express';
import mongoose from 'mongoose';
import usersRoutes from './routes/usersRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import cors from 'cors';
import adminRoutes from './routes/adminRoutes.js';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { registerChatSocket } from './socket/chatSocket.js';

dotenv.config({ path: "./.env" }); 

const app = express();
const Port = 3000;

// Create HTTP server
const httpServer = createServer(app);
  
app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: "http://127.0.0.1:5500",
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
}));
 
app.use("/users", usersRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);


app.get("/", (req, res) => {
  res.send("Welcome to the User Management API");
});

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: "http://127.0.0.1:5500",
    credentials: true,
    methods: ["GET", "POST"],
  }
});

registerChatSocket(io);

mongoose.connect(process.env.DATABASE_URL)
  .then(() => {
    console.log("connected to mongodb");
  })
  .catch((err) => {
    console.error("Error connecting to mongodb", err);
  });

// Start the HTTP server instead of app.listen()
httpServer.listen(Port, () => {
  console.log(`server is running on port ${Port}`);
});