async function getContests() {
  const response = await fetch("https://codeforces.com/api/contest.list");
  const data = await response.json();

  const upcoming = data.result
    .filter(contest => contest.phase === "BEFORE")
    .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds);

  for (const contest of upcoming) {
    const date = new Date(contest.startTimeSeconds * 1000);
    console.log(contest.name);
    console.log("  Starts:", date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
    console.log("  Link: https://codeforces.com/contests/" + contest.id);
  }
}

getContests();

