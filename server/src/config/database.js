import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

export async function connectDatabase() {
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    return;
  }

  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/agentichire", { serverSelectionTimeoutMS: 3000 });
    console.log("MongoDB connected");
  } catch (error) {
    if (process.env.NODE_ENV === "production") throw error;
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log("MongoDB connected via in-memory development server");
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
