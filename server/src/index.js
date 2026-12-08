import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { disconnectDatabase } from "./config/database.js";
import { ingestSpecKnowledge } from "./rag/knowledge.js";

const port = process.env.PORT || 5000;

connectDatabase()
  .then(async () => {
    try {
      await ingestSpecKnowledge();
      console.log("Spec knowledge ingested into RAG");
    } catch (error) {
      console.warn("RAG knowledge ingestion skipped:", error.message);
    }
    app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });

async function shutdown(signal) {
  console.log(`${signal} received`);
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
