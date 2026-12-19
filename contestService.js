const { classify, KNOWN_CATEGORIES } = require("./classifier");
const { getPreferences } = require("./storage");
const { fetchCodeforces, fetchLeetCode, fetchCodeChef } = require("./fetchers");

async function getAllContests() {
  const names = ["Codeforces", "LeetCode", "CodeChef"];
  const results = await Promise.allSettled([
    fetchCodeforces(),
    fetchLeetCode(),
    fetchCodeChef()
  ]);

  let all = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      all = all.concat(result.value);
    } else {
      console.log(names[i] + " failed:", result.reason.message);
    }
  });
  all = all.map(c => ({ ...c, category: classify(c) }));
  all.sort((a, b) => a.startTime - b.startTime);
  return all;
}
async function getFilteredContests() {
  const all = await getAllContests();
  const selected = getPreferences().selectedCategories;

  if (selected === null) return all;
  return all.filter(c => selected.includes(c.category));
}

async function getAvailableCategories() {
  const all = await getAllContests();
  const found = all.map(c => c.category);
  return [...new Set([...KNOWN_CATEGORIES, ...found])].sort();
}

module.exports = { getAllContests, getFilteredContests, getAvailableCategories };

