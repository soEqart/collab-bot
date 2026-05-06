const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
} = require('discord.js');

require('dotenv').config();

// ─────────────────────────────────────────────
// Client setup
// ─────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

// ─────────────────────────────────────────────
// Ready
// ─────────────────────────────────────────────
client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log(`📡 Serving ${client.guilds.cache.size} guild(s)`);
});

// ─────────────────────────────────────────────
// Interaction handler
// ─────────────────────────────────────────────
client.on('interactionCreate', async (interaction) => {

  // slash command
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'collab') {
    await handleCollab(interaction);
  }

  // button
  if (interaction.isButton() && interaction.customId === 'close_collab') {
    await handleClose(interaction);
  }
});

// ─────────────────────────────────────────────
// /collab
// ─────────────────────────────────────────────
async function handleCollab(interaction) {
  try {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    const author = interaction.member;
    const target = interaction.options.getMember('user');

    if (!target) {
      return interaction.editReply('❌ User not found.');
    }

    if (target.id === author.id) {
      return interaction.editReply("❌ You can't collab with yourself.");
    }

    if (target.user.bot) {
      return interaction.editReply("❌ Bots are not allowed.");
    }

    const safe = (s) =>
      s.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20);

    const channel = await guild.channels.create({
      name: `collab-${safe(author.user.username)}-${safe(target.user.username)}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: guild.roles.everyone,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: author.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: target.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ManageChannels,
          ],
        },
      ],
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🎧 Collab Room')
      .setDescription(`Welcome ${author} & ${target}`)
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('close_collab')
        .setLabel('Close Chat')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🔒')
    );

    await channel.send({
      embeds: [embed],
      components: [row],
    });

    await interaction.editReply(`✅ Created: ${channel}`);

  } catch (err) {
    console.error(err);
    if (interaction.deferred) {
      await interaction.editReply('❌ Error creating collab room.');
    }
  }
}

// ─────────────────────────────────────────────
// Close button
// ─────────────────────────────────────────────
async function handleClose(interaction) {
  await interaction.reply({
    content: '🔒 Closing in 3 seconds...',
  });

  setTimeout(async () => {
    try {
      await interaction.channel.delete();
    } catch (err) {
      console.error(err);
    }
  }, 3000);
}

// ─────────────────────────────────────────────
// LOGIN (IMPORTANT)
// ─────────────────────────────────────────────
client.login(process.env.DISCORD_TOKEN);