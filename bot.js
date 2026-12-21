require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const { saveChatId, getChatId, getPreferences, savePreferences } = require("./storage");
const { getFilteredContests, getAvailableCategories } = require("./contestService");
const { REMINDERS } = require("./config");
const { formatContest, formatReminder } = require("./messages");

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.log("Missing TELEGRAM_BOT_TOKEN in the .env file");
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

bot.on("polling_error", error => {
  console.log("Telegram polling error:", error.message);
  if (error.message.includes("401")) {
    console.log("Telegram rejected the token. Check your .env file.");
    process.exit(1);
  }
});

function onlyOwner(handler) {
  return message => {
    const savedChat = getChatId();
    if (savedChat !== null && savedChat !== message.chat.id) {
      bot.sendMessage(message.chat.id, "Sorry, this is a private bot.");
      return;
    }
    handler(message);
  };
}

function command(name, handler) {
  bot.onText(new RegExp("^/" + name + "$"), onlyOwner(handler));
}

command("start", message => {
  saveChatId(message.chat.id);
  bot.sendMessage(
    message.chat.id,
    "Hi! I'm ContestPing.\n\n" +
    "I track upcoming LeetCode, Codeforces and CodeChef contests and remind you " +
    "24 hours and 1 hour before each one you follow.\n\n" +
    "Type /help to see what I can do."
  );
});

command("help", message => {
  bot.sendMessage(
    message.chat.id,
    "Commands:\n\n" +
    "/start - register this chat and see what I do\n" +
    "/upcoming - your next 5 contests\n" +
    "/preferences - choose which contests to follow\n" +
    "/status - your categories and reminder settings\n" +
    "/test - send a sample reminder\n" +
    "/help - show this list"
  );
});

command("status", message => {
  const selected = getPreferences().selectedCategories;
  let categoriesText;
  if (selected === null) {
    categoriesText = "All categories (you haven't customised yet)";
  } else if (selected.length === 0) {
    categoriesText = "None selected";
  } else {
    categoriesText = selected.join("\n");
  }

  const timings = REMINDERS.map(r => r.label).join(", ");

  bot.sendMessage(
    message.chat.id,
    "Selected categories:\n" + categoriesText + "\n\n" +
    "Notifications: ON\n" +
    "Reminder timings: " + timings + " before each contest"
  );
});

command("upcoming", async message => {
  try {
    const contests = (await getFilteredContests()).slice(0, 5);
    if (contests.length === 0) {
      bot.sendMessage(message.chat.id, "No upcoming contests match your preferences.");
      return;
    }
    const text = "Your next contests:\n\n" + contests.map(formatContest).join("\n\n");
    bot.sendMessage(message.chat.id, text, { disable_web_page_preview: true });
  } catch (error) {
    console.log("/upcoming failed:", error.message);
    bot.sendMessage(message.chat.id, "Sorry, I couldn't fetch contests right now. Try again in a minute.");
  }
});

command("test", message => {
  const sample = {
    name: "Sample Weekly Contest",
    link: "https://example.com/sample-contest"
  };
  bot.sendMessage(message.chat.id, formatReminder(sample, 60 * 60 * 1000), {
    disable_web_page_preview: true
  });
});
let prefSession = null;

function buildKeyboard() {
  const rows = prefSession.categories.map((category, index) => [
    {
      text: (prefSession.selected.has(category) ? "✅ " : "⬜ ") + category,
      callback_data: "t:" + index
    }
  ]);

  rows.push([
    { text: "Select all", callback_data: "all" },
    { text: "Clear all", callback_data: "none" }
  ]);
  rows.push([{ text: "💾 Save Preferences", callback_data: "save" }]);

  return { inline_keyboard: rows };
}

command("preferences", async message => {
  try {
    const categories = await getAvailableCategories();
    const saved = getPreferences().selectedCategories;

    prefSession = {
      categories,
      selected: new Set(saved === null ? categories : saved)
    };

    bot.sendMessage(
      message.chat.id,
      "Tap a category to select or deselect it, then press Save Preferences.",
      { reply_markup: buildKeyboard() }
    );
  } catch (error) {
    console.log("/preferences failed:", error.message);
    bot.sendMessage(message.chat.id, "Sorry, I couldn't load the categories. Try again in a minute.");
  }
});

bot.on("callback_query", async query => {
  try {
    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const savedChat = getChatId();

    if (savedChat !== null && savedChat !== chatId) {
      await bot.answerCallbackQuery(query.id);
      return;
    }

    if (!prefSession) {
      await bot.answerCallbackQuery(query.id, {
        text: "This menu expired. Send /preferences again."
      });
      return;
    }

    const data = query.data;

    if (data.startsWith("t:")) {
      const category = prefSession.categories[Number(data.slice(2))];
      if (category) {
        if (prefSession.selected.has(category)) {
          prefSession.selected.delete(category);
        } else {
          prefSession.selected.add(category);
        }
      }
    } else if (data === "all") {
      prefSession.selected = new Set(prefSession.categories);
    } else if (data === "none") {
      prefSession.selected = new Set();
    } else if (data === "save") {
      const chosen = Array.from(prefSession.selected);
      savePreferences(chosen);
      await bot.answerCallbackQuery(query.id, { text: "Preferences saved!" });
      await bot.editMessageText(
        "Saved! You are following " + chosen.length + " categories.\nUse /status to see them.",
        { chat_id: chatId, message_id: messageId }
      );
      prefSession = null;
      return;
    }

    await bot.editMessageReplyMarkup(buildKeyboard(), {
      chat_id: chatId,
      message_id: messageId
    });
    await bot.answerCallbackQuery(query.id);
  } catch (error) {
    console.log("Button handling failed:", error.message);
  }
});

console.log("Bot is running. Send /start to it in Telegram.");
async function sendToOwner(text) {
  const chatId = getChatId();
  if (chatId === null) {
    throw new Error("No chat registered yet. Send /start to the bot.");
  }
  await bot.sendMessage(chatId, text, { disable_web_page_preview: true });
}

module.exports = { bot, sendToOwner };