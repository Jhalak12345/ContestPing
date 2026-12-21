require("dotenv").config();

const token = process.env.TELEGRAM_BOT_TOKEN;

console.log("Token exists:", Boolean(token));
console.log("Length:", token ? token.length : 0);
console.log("Contains a colon:", Boolean(token) && token.includes(":"));
console.log("Has spaces:", Boolean(token) && /\s/.test(token));
console.log("Has quotes:", Boolean(token) && /['"]/.test(token));

fetch("https://api.telegram.org/bot" + token + "/getMe")
  .then(response => response.json())
  .then(data => {
    if (data.ok) {
      console.log("Token OK. Bot username:", data.result.username);
    } else {
      console.log("Telegram says:", data.description);
    }
  })
  .catch(error => console.log("Network problem:", error.message));