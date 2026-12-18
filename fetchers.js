async function fetchCodeforces() {
  const response = await fetch("https://codeforces.com/api/contest.list");
  const data = await response.json();

  return data.result
    .filter(c => c.phase === "BEFORE")
    .map(c => ({
      platform: "Codeforces",
      name: c.name,
      startTime: c.startTimeSeconds * 1000,
      durationMinutes: c.durationSeconds / 60,
      link: "https://codeforces.com/contests/" + c.id
    }));
}

async function fetchLeetCode() {
  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `{ upcomingContests { title titleSlug startTime duration } }`
    })
  });
  const data = await response.json();

  return data.data.upcomingContests.map(c => ({
    platform: "LeetCode",
    name: c.title,
    startTime: c.startTime * 1000,
    durationMinutes: c.duration / 60,
    link: "https://leetcode.com/contest/" + c.titleSlug
  }));
}

async function fetchCodeChef() {
  const url =
    "https://www.codechef.com/api/list/contests/all?sort_by=START&sort_order=asc&offset=0&mode=all";
  const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  const data = await response.json();

  return data.future_contests.map(c => ({
    platform: "CodeChef",
    name: c.contest_name,
    startTime: new Date(c.contest_start_date_iso).getTime(),
    durationMinutes: Number(c.contest_duration),
    link: "https://www.codechef.com/" + c.contest_code
  }));
}

module.exports = { fetchCodeforces, fetchLeetCode, fetchCodeChef };