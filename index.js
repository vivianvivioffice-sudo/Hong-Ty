require("dotenv").config();
const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ChannelType
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers
    ]
});

client.once("ready", () => {
    console.log(`✅ Bot online: ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;

    /* ================= !MOVE ================= */
    if (message.content.startsWith("!move")) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.MoveMembers)) {
            return message.reply("❌ Bạn không có quyền Move Members!");
        }

        const args = message.content.split(" ").slice(1);
        const targetName = args.join(" ");
        if (!targetName) return message.reply("❌ Vui lòng nhập tên phòng đích!");

        const sourceChannel = message.member.voice.channel;
        if (!sourceChannel) return message.reply("❌ Bạn phải ở trong voice channel để dùng !move!");

        // Tìm phòng đích theo tên
        const targetChannel = message.guild.channels.cache.find(
            ch =>
                ch.type === ChannelType.GuildVoice &&
                ch.name.toLowerCase() === targetName.toLowerCase()
        );

        if (!targetChannel) return message.reply("❌ Không tìm thấy phòng đích!");

        const members = [...sourceChannel.members.values()];
        if (members.length === 0) return message.reply("❌ Không có ai trong phòng để kéo!");

        const logMessage = await message.channel.send(
            `🔄 Đang kéo **${members.length}** thành viên từ **${sourceChannel.name}** về **${targetChannel.name}**...`
        );

        let moved = 0;
        for (const member of members) {
            try {
                await member.voice.setChannel(targetChannel);
                moved++;

                if (moved % 3 === 0 || moved === members.length) {
                    await logMessage.edit(
                        `🔄 Đang kéo... ✅ Đã kéo **${moved} / ${members.length}**`
                    );
                }
            } catch {}
        }

        await logMessage.edit(
            `🎉 **HOÀN TẤT !move**\n` +
            `📦 Tổng thành viên: **${members.length}**\n` +
            `✅ Thành công: **${moved}**\n` +
            `📍 Phòng đích: **${targetChannel.name}**`
        );
    }

    /* ================= !MOVEALL ================= */
    if (message.content === "!moveall") {
        if (!message.member.permissions.has(PermissionsBitField.Flags.MoveMembers)) {
            return message.reply("❌ Bạn không có quyền Move Members!");
        }

        const targetChannel = message.member.voice.channel;
        if (!targetChannel) return message.reply("❌ Bạn phải ở trong voice channel để dùng !moveall!");

        const voiceChannels = message.guild.channels.cache.filter(
            ch => ch.type === ChannelType.GuildVoice
        );

        let totalMembers = 0;
        for (const vc of voiceChannels.values()) {
            if (vc.id !== targetChannel.id) {
                totalMembers += vc.members.size;
            }
        }

        if (totalMembers === 0) return message.reply("❌ Không có ai ở voice khác để gom!");

        const logMessage = await message.channel.send(
            `🔄 Đang gom **${totalMembers}** thành viên từ tất cả voice về **${targetChannel.name}**...`
        );

        let moved = 0;
        for (const vc of voiceChannels.values()) {
            if (vc.id === targetChannel.id) continue;

            for (const member of vc.members.values()) {
                try {
                    await member.voice.setChannel(targetChannel);
                    moved++;

                    if (moved % 5 === 0 || moved === totalMembers) {
                        await logMessage.edit(
                            `🔄 Đang gom thành viên... ✅ Đã kéo **${moved} / ${totalMembers}**`
                        );
                    }
                } catch {}
            }
        }

        await logMessage.edit(
            `🎉 **HOÀN TẤT !moveall**\n` +
            `📦 Tổng thành viên: **${totalMembers}**\n` +
            `✅ Thành công: **${moved}**\n` +
            `📍 Phòng đích: **${targetChannel.name}**`
        );
    }
});

client.login(process.env.TOKEN);
