async function getLeetCodeContests() {
  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `{
        upcomingContests {
          title
          titleSlug
          startTime
          duration
        }
      }`
    })
  });

  const data = await response.json();

  for (const contest of data.data.upcomingContests) {
    const date = new Date(contest.startTime * 1000);
    console.log(contest.title);
    console.log("  Starts:", date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
    console.log("  Link: https://leetcode.com/contest/" + contest.titleSlug);
  }
}

getLeetCodeContests();