import 'dotenv/config';
import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import { getFreeGames } from './epic.js';
import { loadState, saveState } from './state.js';

const token = process.env.DISCORD_TOKEN;
const channelId = process.env.DISCORD_CHANNEL_ID;
const country = process.env.EPIC_COUNTRY || 'IN';
const locale = process.env.EPIC_LOCALE || 'en-US';
const pollMs = Number(process.env.POLL_INTERVAL_MS || 15 * 60 * 1000);

if (!token || !channelId) {
  console.error('Missing DISCORD_TOKEN or DISCORD_CHANNEL_ID in environment.');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function postAlerts(games) {
  const channel = await client.channels.fetch(channelId);
  const embeds = games.slice(0, 10).map((g) => {
    const img = (g.keyImages || []).find(k => k.type === 'OfferImageWide') || (g.keyImages || [])[0];
    const urlSlug = g.productSlug || g.urlSlug || (g.catalogNs?.mappings?.[0]?.pageSlug ?? null);
    const url = urlSlug ? `https://store.epicgames.com/p/${urlSlug}`.replace('/p/p/', '/p/') : 'https://store.epicgames.com/';
    const price = g.price?.totalPrice;
    const fmtPrice = price?.fmtPrice?.originalPrice || '—';
    const embed = new EmbedBuilder()
      .setTitle(g.title)
      .setURL(url)
      .setDescription(g.description?.slice(0, 300) || '')
      .addFields(
        { name: 'Status', value: 'Free for a limited time', inline: true },
        { name: 'Original Price', value: fmtPrice.toString(), inline: true },
      )
      .setFooter({ text: 'Epic Games Store' })
      .setColor(0x00AE86);
    if (img?.url) embed.setImage(img.url);
    return embed;
  });

  // Send in batches to avoid exceeding 10 embeds per message
  for (let i = 0; i < embeds.length; i += 10) {
    await channel.send({ embeds: embeds.slice(i, i + 10) });
  }
}

async function tick() {
  try {
    const state = await loadState();
    const seen = new Set(state.seenIds || []);

    const games = await getFreeGames({ country, locale });
    const newOnes = games.filter(g => !seen.has(g.id));

    if (newOnes.length > 0) {
      await postAlerts(newOnes);
      newOnes.forEach(g => seen.add(g.id));
      await saveState({ seenIds: Array.from(seen).slice(-500) });
      console.log(`Posted ${newOnes.length} new free game(s).`);
    } else {
      console.log('No new free games.');
    }
  } catch (err) {
    console.error('Tick error:', err?.message || err);
  }
}

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}. Monitoring Epic free games…`);
  await tick();
  setInterval(tick, pollMs);
});

client.login(token);
