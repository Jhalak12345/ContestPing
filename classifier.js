function classify(contest) {
  const name = contest.name.toLowerCase();

  if (contest.platform === "LeetCode") {
    if (name.includes("biweekly")) return "LeetCode - Biweekly";
    if (name.includes("weekly")) return "LeetCode - Weekly";
  }

  if (contest.platform === "Codeforces") {
    if (name.includes("educational")) return "Codeforces - Educational";
    if (name.includes("global round")) return "Codeforces - Global";
    if (name.includes("div. 1 + div. 2")) return "Codeforces - Div. 1 + Div. 2";
    if (name.includes("div. 1")) return "Codeforces - Div. 1";
    if (name.includes("div. 2")) return "Codeforces - Div. 2";
    if (name.includes("div. 3")) return "Codeforces - Div. 3";
    if (name.includes("div. 4")) return "Codeforces - Div. 4";
  }

  if (contest.platform === "CodeChef") {
    if (name.includes("starters")) return "CodeChef - Starters";
    if (name.includes("cook-off") || name.includes("cookoff")) return "CodeChef - Cook-Off";
    if (name.includes("lunchtime") || name.includes("lunch time")) return "CodeChef - Lunchtime";
    if (name.includes("long challenge")) return "CodeChef - Long Challenge";
    if (name.includes("monday munch")) return "CodeChef - Monday Munch";
  }

  return contest.platform + " - Other";
}
const KNOWN_CATEGORIES = [
  "LeetCode - Weekly",
  "LeetCode - Biweekly",
  "Codeforces - Div. 1",
  "Codeforces - Div. 2",
  "Codeforces - Div. 3",
  "Codeforces - Div. 4",
  "Codeforces - Div. 1 + Div. 2",
  "Codeforces - Educational",
  "Codeforces - Global",
  "CodeChef - Starters",
  "CodeChef - Cook-Off",
  "CodeChef - Lunchtime",
  "CodeChef - Long Challenge",
  "CodeChef - Monday Munch"
];

module.exports = { classify, KNOWN_CATEGORIES };
