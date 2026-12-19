const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data.json");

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

module.exports = { getPreferences, savePreferences };