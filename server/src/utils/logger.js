import fs from "fs";
import path from "path";

const logDir = path.resolve(process.cwd(), "logs");
fs.mkdirSync(logDir, { recursive: true });

export function logFailure({ agentName, workflowState, error }) {
  const entry = {
    agentName,
    workflowState,
    stackTrace: error?.stack || String(error),
    timestamp: new Date().toISOString()
  };
  fs.appendFileSync(path.join(logDir, "workflow.log"), `${JSON.stringify(entry)}\n`);
  console.error(entry);
}
