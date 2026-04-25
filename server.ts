import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer as createHttpServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Routes
import authRoutes from "./server/routes/auth.routes.js";
import studentRoutes from "./server/routes/student.routes.js";
import attendanceRoutes from "./server/routes/attendance.routes.js";
import homeworkRoutes from "./server/routes/homework.routes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = Number(process.env.PORT) || 3000;

  // DB Connection
  try {
    const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentflow";
    await mongoose.connect(mongoURI);
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }

  // Middleware
  app.use(express.json());
  app.use(cors());

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api/attendance", attendanceRoutes);
  app.use("/api/homework", homeworkRoutes);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Real-time communication setup
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join-class", (classId) => {
      socket.join(`class-${classId}`);
    });

    socket.on("attendance-marked", (data) => {
      io.to(`class-${data.classId}`).emit("new-attendance", data);
    });

    socket.on("suspicious-activity", (data) => {
      io.to(`class-${data.classId}`).emit("alert", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
