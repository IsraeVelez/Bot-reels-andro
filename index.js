const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const LIMITED_CHANNEL_ID = process.env.LIMITED_CHANNEL_ID;
const MAX_MESSAGES = 15;
const userMessageCount = new Map();

function resetWeeklyCounts() {
  userMessageCount.clear();
  console.log("Contadores reiniciados (nuevo ciclo semanal).");
}
setInterval(resetWeeklyCounts, 604800000);

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id === LIMITED_CHANNEL_ID) {
    const userId = message.author.id;
    const count = userMessageCount.get(userId) || 0;

    if (count >= MAX_MESSAGES) {
      await message.delete().catch(console.error);
      message.channel.send(`<@${userId}> ya alcanzaste el límite de ${MAX_MESSAGES} mensajes esta semana.`)
        .then(msg => setTimeout(() => msg.delete(), 5000));
    } else {
      userMessageCount.set(userId, count + 1);
    }
  }
});

client.once('clientReady', () => {
  console.log(`Bot conectado como ${client.user.tag}`);
});

client.login(process.env.TOKEN);
