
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
const Port = process.env.PORT || 3000;
const allowedOrigins = [
  'https://frontend7854-x6al.vercel.app'
];

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true // Include this if you send cookies or auth headers
}));
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
};
// Create HTTP server
const httpServer = createServer(app);
  
app.use(express.json());
app.use(cookieParser());

app.use(cors(corsOptions));
 
app.use("/users", usersRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);


app.get("/", (req, res) => {
  res.send("Welcome to the User Management API");
});

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: corsOptions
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
httpServer.listen(Port, "0.0.0.0", () => {
  console.log(`server is running on port ${Port}`);
});