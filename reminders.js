const { getFilteredContests } = require("./contestService");
const { hasBeenSent, markAsSent } = require("./storage");
const { REMINDERS } = require("./config");
const { formatReminder } = require("./messages");

async function sendReminder(contest, msLeft) {
  const { sendToOwner } = require("./bot");
  await sendToOwner(formatReminder(contest, msLeft));
}

async function processContests(contests, now, send) {
  for (const contest of contests) {
    const msLeft = contest.startTime - now;
    if (msLeft <= 0) continue;

    const due = REMINDERS.filter(r => msLeft <= r.ms);
    if (due.length === 0) continue;

    const latest = due[due.length - 1];
    const latestKey = contest.link + "|" + latest.label;
    if (hasBeenSent(latestKey)) continue;

    try {
      await send(contest, msLeft);
    } catch (error) {
      console.log("Could not send reminder for " + contest.name + ":", error.message);
      continue;
    }

    for (const r of due) {
      markAsSent(contest.link + "|" + r.label);
    }
  }
}

async function checkReminders() {
  const contests = await getFilteredContests();
  await processContests(contests, Date.now(), sendReminder);
}

module.exports = { checkReminders, processContests };