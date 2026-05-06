require('dotenv').config(); 
console.log("TOKEN:", process.env.DISCORD_TOKEN);

// deploy-commands.js
// Run this ONCE to register /collab slash command globally (or per-guild)
// Usage: node deploy-commands.js

const { REST, Routes, ApplicationCommandOptionType } = require('discord.js');
require('dotenv').config();

const commands = [
  {
    name: 'collab',
    description: '🎧 Create a private collab chat with another user',
    options: [
      {
        name: 'user',
        description: 'The user you want to collab with',
        type: ApplicationCommandOptionType.User,
        required: true,
      },
    ],
  },
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('⏳ Registering slash commands...');

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log('✅ Commands registered successfully');
  } catch (error) {
    console.error('❌ Error registering commands:', error);
  }
})();
