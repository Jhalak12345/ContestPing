const { classify, KNOWN_CATEGORIES } = require("./classifier");
const { getPreferences } = require("./storage");
const { fetchCodeforces, fetchLeetCode, fetchCodeChef } = require("./fetchers");
const CACHE_MINUTES = 15;

const sources = [
  { name: "Codeforces", fetch: fetchCodeforces },
  { name: "LeetCode", fetch: fetchLeetCode },
  { name: "CodeChef", fetch: fetchCodeChef }
];

const cache = {};

async function refreshSource(source) {
  const cached = cache[source.name];
  const isFresh =
    cached && Date.now() - cached.fetchedAt < CACHE_MINUTES * 60 * 1000;
  if (isFresh) return;

  try {
    console.log("Fetching " + source.name + " from the internet...");
    const contests = await source.fetch();
    cache[source.name] = { contests, fetchedAt: Date.now() };
  } catch (error) {
    console.log(source.name + " failed:", error.message);
  }
}

async function getAllContests() {
  await Promise.all(sources.map(refreshSource));

  let all = [];
  for (const source of sources) {
    if (cache[source.name]) {
      all = all.concat(cache[source.name].contests);
    }
  }

  all = all.map(c => ({ ...c, category: classify(c) }));
  all = all.filter(c => c.startTime > Date.now());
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

