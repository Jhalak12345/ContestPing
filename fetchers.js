async function getJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) {
    throw new Error("HTTP " + response.status + " from " + new URL(url).hostname);
  }
  return response.json();
}

async function fetchCodeforces() {
  const data = await getJson("https://codeforces.com/api/contest.list");
  if (data.status !== "OK") {
    throw new Error("Codeforces API returned status " + data.status);
  }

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
  const data = await getJson("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `{ upcomingContests { title titleSlug startTime duration } }`
    })
  });

  const list = data.data && data.data.upcomingContests;
  if (!Array.isArray(list)) {
    throw new Error("LeetCode returned unexpected data");
  }

  return list.map(c => ({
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
  const data = await getJson(url, { headers: { "User-Agent": "Mozilla/5.0" } });

  if (!Array.isArray(data.future_contests)) {
    throw new Error("CodeChef returned unexpected data");
  }

  return data.future_contests.map(c => ({
    platform: "CodeChef",
    name: c.contest_name,
    startTime: new Date(c.contest_start_date_iso).getTime(),
    durationMinutes: Number(c.contest_duration),
    link: "https://www.codechef.com/" + c.contest_code
  }));
}

module.exports = { fetchCodeforces, fetchLeetCode, fetchCodeChef };