# ContestPing

A personal competitive programming contest tracker. It fetches upcoming contests from
LeetCode, Codeforces and CodeChef, lets me choose which contest categories to follow,
and sends Telegram reminders 24 hours and 1 hour before each one.

## Features

- Fetches upcoming contests from three platforms and merges them into one common format
- Classifies contests into categories (for example Codeforces Div. 2, LeetCode Weekly,
  CodeChef Starters). Unrecognised contests are labelled "Other" instead of guessed.
- Website with a countdown for each contest and a preferences panel
- Telegram bot with six commands: /start, /upcoming, /preferences, /status, /test, /help
- Preferences are shared: the website and the bot read and write the same saved settings
- Automatic reminders with duplicate prevention that survives restarts
- Catches up on missed reminders if the server was down

## Tech stack

Node.js, Express, node-cron, node-telegram-bot-api, dotenv, plain HTML/CSS/JavaScript,
JSON file storage.

## How it works

```
LeetCode / Codeforces / CodeChef
        |
   fetchers.js        gets contests, returns one common format
        |
   classifier.js      labels each contest with a category
        |
   contestService.js  15-minute cache, sorting, preference filtering
        |
   +----+-----------------+------------------+
   |                      |                  |
 server.js (REST API)   bot.js (Telegram)   reminders.js (node-cron, every 5 min)
   |                      |                  |
 website (public/)      commands + buttons   duplicate check -> Telegram message
        \                 |                  /
              storage.js -> data.json
```

## Project structure

| File | Purpose |
|---|---|
| `server.js` | Express server, REST API, starts the scheduler and the bot |
| `bot.js` | Telegram commands and inline buttons |
| `fetchers.js` | One function per platform, with timeouts and response checks |
| `classifier.js` | Turns a contest name into a category |
| `contestService.js` | Cache, sorting and preference filtering |
| `reminders.js` | Decides which reminder is due and sends it once |
| `storage.js` | Reads and writes `data.json` |
| `messages.js` | Text formatting for Telegram |
| `config.js` | Reminder timings |
| `public/` | The website (HTML, CSS, JavaScript) |

## Setup

1. Clone the repository and install dependencies:
   ```
   npm install
   ```
2. Create a Telegram bot with @BotFather and copy its token.
3. Copy `.env.example` to `.env` and paste your token into it.
4. Start the app:
   ```
   npm start
   ```
5. Open http://localhost:3000, then send /start to your bot in Telegram.

## Design decisions

- **Windows instead of exact times:** the scheduler runs every 5 minutes, so it checks
  "is the contest less than 24 hours away and not yet reminded?" rather than an exact moment.
- **Reminder history in storage:** each sent reminder is saved, so a restart never repeats it.
- **Marked as sent only after Telegram accepts the message**, so a failed send is retried.
- **Per-platform cache that keeps old data on failure:** one broken platform does not
  break the rest.
- **Single-owner bot:** only the chat that first sent /start is answered.

## Limitations

- LeetCode and CodeChef do not have official public contest APIs, so the app uses the
  same endpoints their websites use. These can change without notice.
- Data is stored in a JSON file, which suits a personal single-user tool but not many users.
- The reminder history grows over time and is not cleaned up yet.

## Possible improvements

- Switch the storage to a real database
- Custom reminder timings per category
- Clean up old reminder history automatically
- Turn notifications on and off from the bot

## 🚀 Deployment

ContestPing is deployed on **Suga Cloud**, allowing the web dashboard and Telegram bot to run independently of a local machine.

### 🔗 Live Demo

[Access ContestPing](https://msbfjxjql07f-production-wxk0h3rf.us-central1.suga.run)

### Deployment Configuration

| Component | Configuration |
|-----------|---------------|
| Hosting Platform | Suga Cloud |
| Environment | Production |
| Containerization | Docker |
| Backend | Node.js + Express.js |
| Service Port | 3000 |
| Protocol | HTTPS |
| Bot Communication | Telegram Bot API (Long Polling) |
| Persistent Storage | 1 GiB Volume |

### Deployment Architecture

```mermaid
flowchart TD
    A[GitHub Repository] --> B[Suga Cloud]
    B --> C[Docker Container]
    C --> D[Express Server]
    C --> E[Telegram Bot]
    D --> F[Web Dashboard]
    E --> G[Telegram Users]
    C --> H[Persistent Storage]
    C --> I[Contest Data Sources]
```

### Environment Variables

The following environment variables are configured securely through the Suga dashboard:

| Variable | Description |
|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Telegram bot authentication token |
| `PORT` | Backend server port (3000) |
| `WEB_ENABLED` | Enables the web dashboard |
| `DATA_DIR` | Persistent data directory (/data) |

Sensitive credentials are excluded from version control and managed through environment variables.

### Persistent Storage

A dedicated persistent storage volume is mounted at `/data` to retain user preferences, registered chat IDs, and reminder history across container restarts and redeployments.

### Deployment Features

- Cloud-hosted backend and Telegram bot.
- Publicly accessible web dashboard over HTTPS.
- Automated contest fetching and reminder scheduling.
- Docker-based containerized deployment.
- Secure environment variable management.
- Persistent storage for application data.
- Independent operation without requiring a local machine to remain active.

### Health Check

The application provides a health check endpoint to verify backend availability:

[Check Service Health](https://msbfjxjql07f-production-wxk0h3rf.us-central1.suga.run/healthz)


