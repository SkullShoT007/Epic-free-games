# Epic Free Games Discord Bot

Alerts a Discord channel when new free games become available on the Epic Games Store. Uses Epic's public `freeGamesPromotions` endpoint and posts rich embeds with title, description, image, link, and original price.

## Prerequisites
- Node.js 18+
- A Discord bot token and a channel ID

## Setup
1. Install dependencies:
   - Windows PowerShell:
     ```powershell
     npm install
     ```
2. Create a Discord application and bot:
   - https://discord.com/developers/applications → New Application → Bot → Reset Token (copy it)
   - Ensure the bot has the "Server Members Intent" disabled (not needed) and "Presence/Message Content" not required. Only Guilds intent is used.
   - Invite the bot to your server with at least `Send Messages` permission in the target channel. Suggested scopes/permissions:
     - Scope: `bot`
     - Permissions: `Send Messages`, `Embed Links`
3. Copy `.env.example` to `.env` and fill in values:
   ```env
   DISCORD_TOKEN=your_bot_token
   DISCORD_CHANNEL_ID=your_channel_id
   EPIC_COUNTRY=IN
   EPIC_LOCALE=en-US
   POLL_INTERVAL_MS=900000
   ```
   - To get a channel ID, enable Developer Mode in Discord → Right-click the channel → Copy ID.

## Run
- Development/normal run:
  ```powershell
  npm start
  ```

The bot logs in, posts any currently free games it hasn't announced yet, and then checks periodically based on `POLL_INTERVAL_MS` (default 15 minutes).

## How it works
- `src/epic.js` calls Epic's `freeGamesPromotions` endpoint and filters offers that are currently free (discount price 0 or a live 100% promo window).
- `src/state.js` stores `seenIds` in `data/state.json` to avoid duplicate alerts across restarts.
- `src/index.js` logs into Discord, fetches new free offers, posts embeds, and repeats on a timer.

## Notes
- If you prefer alerts for all new releases (not just free), tell me and I can add another feed that watches the general catalog and applies your filters (e.g., genre/tags/price thresholds/regions).
- Epic regional availability varies. Adjust `EPIC_COUNTRY`/`EPIC_LOCALE` to your preference.
