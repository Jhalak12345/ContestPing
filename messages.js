function formatTimeLeft(ms) {
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatDate(ms) {
  return new Date(ms).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function formatContest(contest) {
  return (
    `${contest.platform}: ${contest.name}\n` +
    `${formatDate(contest.startTime)} | ${contest.durationMinutes} min\n` +
    `${contest.link}`
  );
}

function formatReminder(contest, msLeft) {
  return (
    `Hey! Your ${contest.name} starts in ${formatTimeLeft(msLeft)}.\n\n` +
    `Get ready and don't miss it!\n\n` +
    `Contest link: ${contest.link}`
  );
}

module.exports = { formatTimeLeft, formatDate, formatContest, formatReminder };