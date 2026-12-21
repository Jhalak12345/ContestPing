const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(process.env.DATA_DIR || __dirname, "data.json");
const DEFAULT_DATA = {
  preferences: { selectedCategories: null }
};

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    return structuredClone(DEFAULT_DATA);
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getPreferences() {
  return readData().preferences;
}

function savePreferences(selectedCategories) {
  const data = readData();
  data.preferences.selectedCategories = selectedCategories;
  writeData(data);
}

function hasBeenSent(key) {
  const data = readData();
  return (data.sentReminders || []).includes(key);
}

function markAsSent(key) {
  const data = readData();
  data.sentReminders = data.sentReminders || [];
  if (!data.sentReminders.includes(key)) {
    data.sentReminders.push(key);
    writeData(data);
  }
}
function saveChatId(chatId) {
  const data = readData();
  data.chatId = chatId;
  writeData(data);
}

function getChatId() {
  return readData().chatId || null;
}
module.exports = { getPreferences, savePreferences, hasBeenSent, markAsSent, saveChatId, getChatId };