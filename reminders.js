const { getFilteredContests } = require("./contestService");
const { hasBeenSent, markAsSent } = require("./storage");

const REMINDERS = [
  { label: "24h", ms: 24 * 60 * 60 * 1000 },
  { label: "1h", ms: 1 * 60 * 60 * 1000 }
];

function formatTimeLeft(ms) {
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function sendReminder(contest, msLeft) {
  console.log(`REMINDER: ${contest.name} starts in ${formatTimeLeft(msLeft)}`);
  console.log(`  ${contest.link}`);
}

function processContests(contests, now, send) {
  for (const contest of contests) {
    const msLeft = contest.startTime - now;
    if (msLeft <= 0) continue;

    const due = REMINDERS.filter(r => msLeft <= r.ms);
    if (due.length === 0) continue;

    const latest = due[due.length - 1];
    const latestKey = contest.link + "|" + latest.label;
    if (hasBeenSent(latestKey)) continue;

    send(contest, msLeft);
    for (const r of due) {
      markAsSent(contest.link + "|" + r.label);
    }
  }
}

async function checkReminders() {
  const contests = await getFilteredContests();
  processContests(contests, Date.now(), sendReminder);
}

module.exports = { checkReminders, processContests };