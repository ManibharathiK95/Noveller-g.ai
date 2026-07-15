import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Enable JSON body parsing with increased limit (for novel content)
app.use(express.json({ limit: "50mb" }));

// Enable CORS for cross-origin requests (necessary when hosting the frontend on GitHub Pages)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "X-Requested-With,Content-Type,Accept");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Security check for sync key to prevent directory traversal
function isValidSyncKey(key: string): boolean {
  return /^[a-zA-Z0-9_-]{3,30}$/.test(key);
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Retrieve novel data by sync key
app.get("/api/sync/:key", (req, res) => {
  const { key } = req.params;

  if (!isValidSyncKey(key)) {
    return res.status(400).json({ error: "Invalid sync key format. Must be 3-30 alphanumeric characters, dashes, or underscores." });
  }

  const filePath = path.join(DATA_DIR, `${key.toLowerCase()}.json`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "No synchronized data found for this key." });
  }

  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(fileContent);
    return res.json(data);
  } catch (error) {
    console.error("Error reading sync file:", error);
    return res.status(500).json({ error: "Failed to read synchronized data." });
  }
});

// Save/upload novel data by sync key
app.post("/api/sync/:key", (req, res) => {
  const { key } = req.params;
  const payload = req.body;

  if (!isValidSyncKey(key)) {
    return res.status(400).json({ error: "Invalid sync key format. Must be 3-30 alphanumeric characters, dashes, or underscores." });
  }

  if (!payload || typeof payload !== "object") {
    return res.status(400).json({ error: "Invalid data payload." });
  }

  const filePath = path.join(DATA_DIR, `${key.toLowerCase()}.json`);

  try {
    // Add timestamp to the payload
    const dataToSave = {
      ...payload,
      syncedAt: Date.now()
    };
    
    fs.writeFileSync(filePath, JSON.stringify(dataToSave, null, 2), "utf-8");
    return res.json({ success: true, message: "Trilogy successfully synchronized to cloud.", syncedAt: dataToSave.syncedAt });
  } catch (error) {
    console.error("Error writing sync file:", error);
    return res.status(500).json({ error: "Failed to save synchronized data to cloud." });
  }
});

// Vite server middleware setup for UI
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

initializeServer().catch((err) => {
  console.error("Failed to start server:", err);
});
