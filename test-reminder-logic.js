const { processContests } = require("./reminders");

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;
const start = Date.now() + 100 * HOUR;

const fakeA = {
  name: "Fake Contest A",
  link: "https://fake.test/a-" + start,
  startTime: start
};
const fakeB = {
  name: "Fake Contest B (server was down)",
  link: "https://fake.test/b-" + start,
  startTime: start
};

function send(contest, msLeft) {
  console.log("   SENT: " + contest.name + " (" + Math.round(msLeft / MIN) + " min left)");
}

async function check(label, contest, timeBeforeStart) {
  console.log(label);
  await processContests([contest], contest.startTime - timeBeforeStart, send);
}

async function run() {
  await check("30h before   -> expect nothing", fakeA, 30 * HOUR);
  await check("23h before   -> expect 24h reminder", fakeA, 23 * HOUR);
  await check("22h before   -> expect nothing (duplicate)", fakeA, 22 * HOUR);
  await check("50min before -> expect 1h reminder", fakeA, 50 * MIN);
  await check("40min before -> expect nothing (duplicate)", fakeA, 40 * MIN);
  await check("5min AFTER start -> expect nothing", fakeA, -5 * MIN);
  await check("B first seen 30min before -> expect ONE reminder only", fakeB, 30 * MIN);
  await check("B again 20min before -> expect nothing", fakeB, 20 * MIN);
}

run();