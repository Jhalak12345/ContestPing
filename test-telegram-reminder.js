const { processContests } = require("./reminders");
const { sendToOwner } = require("./bot");
const { formatReminder } = require("./messages");

async function run() {
  const start = Date.now() + 50 * 60 * 1000;
  const fake = {
    name: "Fake Test Contest",
    link: "https://example.com/fake-" + start,
    startTime: start
  };

  await processContests([fake], Date.now(), (contest, msLeft) =>
    sendToOwner(formatReminder(contest, msLeft))
  );

  console.log("Done. Check Telegram.");
  process.exit(0);
}

run();