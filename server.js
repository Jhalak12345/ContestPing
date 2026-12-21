require("dotenv").config();
require("./bot");
const express = require("express");
const { getFilteredContests, getAvailableCategories } = require("./contestService");
const { getPreferences, savePreferences } = require("./storage");
const cron = require("node-cron");
const { checkReminders } = require("./reminders");

const app = express();
app.get("/healthz", (req, res) => res.send("ok"));

if (process.env.WEB_ENABLED === "false") {
  app.use((req, res) => res.status(404).send("Not found"));
}
const path = require("path");

app.use(express.static("public"));
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get("/api/contests", async (req, res) => {
  try {
    res.json(await getFilteredContests());
  } catch (error) {
    res.status(500).json({ error: "Could not fetch contests" });
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    res.json(await getAvailableCategories());
  } catch (error) {
    res.status(500).json({ error: "Could not fetch categories" });
  }
});

app.get("/api/preferences", (req, res) => {
  res.json(getPreferences());
});

app.post("/api/preferences", (req, res) => {
  const { selectedCategories } = req.body;

  if (!Array.isArray(selectedCategories)) {
    return res.status(400).json({ error: "selectedCategories must be a list" });
  }

  savePreferences(selectedCategories);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);

  checkReminders().catch(error => {
    console.log("Startup reminder check failed:", error.message);
  });
});

cron.schedule("*/5 * * * *", async () => {
  try {
    await checkReminders();
  } catch (error) {
    console.log("Reminder check failed:", error.message);
  }
});

process.on("unhandledRejection", error => {
  console.log("Unhandled problem:", error);
});

process.on("uncaughtException", error => {
  console.log("Fatal error, shutting down so it can restart:", error);
  process.exit(1);
});