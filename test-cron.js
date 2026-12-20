const cron = require("node-cron");

console.log("Scheduler started. Waiting...");

cron.schedule("* * * * *", () => {
  console.log("Tick! The time is", new Date().toLocaleTimeString("en-IN"));
});