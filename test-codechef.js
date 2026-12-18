async function getCodeChefContests() {
  const url =
    "https://www.codechef.com/api/list/contests/all?sort_by=START&sort_order=asc&offset=0&mode=all";

  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" }
  });

  const data = await response.json();

  for (const contest of data.future_contests) {
    const date = new Date(contest.contest_start_date_iso);
    console.log(contest.contest_name);
    console.log("  Starts:", date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
    console.log("  Duration:", contest.contest_duration, "minutes");
    console.log("  Link: https://www.codechef.com/" + contest.contest_code);
  }
}

getCodeChefContests();