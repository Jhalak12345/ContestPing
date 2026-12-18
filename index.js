const { fetchCodeforces, fetchLeetCode, fetchCodeChef } = require("./fetchers");

async function main() {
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

  all.sort((a, b) => a.startTime - b.startTime);

  console.log("Next 10 contests:\n");
  for (const c of all.slice(0, 10)) {
    const date = new Date(c.startTime).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    console.log(`[${c.platform}] ${c.name}`);
    console.log(`  ${date} | ${c.durationMinutes} min`);
    console.log(`  ${c.link}`);
  }
}

main();