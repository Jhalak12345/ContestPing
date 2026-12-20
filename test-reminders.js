const { checkReminders } = require("./reminders");

async function run() {
  console.log("--- First check ---");
  await checkReminders();
  console.log("--- Second check (should print nothing) ---");
  await checkReminders();
}

run();