// © 2026 Alpha - GENERAL COMMANDS (FULL SYNCHRONIZED MENU) 🎄 CHRISTMAS EDITION

const fs = require('fs');
const os = require('os');
const path = require('path');
const { parsePhoneNumber } = require('awesome-phonenumber');
const config = require("../../settings/config");

const R = (arr) => arr[Math.floor(Math.random() * arr.length)];

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

function runtime(seconds) {
    seconds = Number(seconds);
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor(seconds % (3600 * 24) / 3600);
    const m = Math.floor(seconds % 3600 / 60);
    const s = Math.floor(seconds % 60);
    return `${d}d ${h}h ${m}m ${s}s`;
}

// ======================================================
// MENU IMAGE: download/read once, then reuse the Buffer
// ======================================================

const MENU_IMAGES = [
    'https://files.catbox.moe/tbw1kw.png',
    'https://files.catbox.moe/yj70un.png',
    'https://files.catbox.moe/8cn35i.png',
    'https://files.catbox.moe/15q7l0.png',
    'https://files.catbox.moe/quqdx4.png',
    'https://files.catbox.moe/xtluz8.png'
];

const menuImgCache = new Map();

async function getMenuImg() {
    const src = MENU_IMAGES.length ? R(MENU_IMAGES) : config.thumbUrl;
    if (!src) throw new Error('No menu image configured');

    const cached = menuImgCache.get(src);
    if (cached) return cached;

    let buf;

    if (/^https?:\/\//i.test(src)) {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`Menu image HTTP ${res.status}`);
        buf = Buffer.from(await res.arrayBuffer());
    } else {
        buf = fs.readFileSync(src);
    }

    if (buf.length < 300 * 1024) menuImgCache.set(src, buf);
    return buf;
}

// ======================================================
// COUNTRY DETECTION
// ======================================================

const getCountry = async (m, sock) => {
    try {
        let jid = m.key?.participantAlt || m.key?.remoteJidAlt || m.sender;
        let num = jid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');

        if ((jid.includes('@lid') || num.length < 9) && m.isGroup) {
            const md = await sock.groupMetadata(m.chat);
            const p = md.participants.find(x => x.id === m.sender || x.lid === m.sender);
            const real = p?.phoneNumber || (p?.jid && !p.jid.includes('@lid') ? p.jid : '');

            if (real) num = real.split('@')[0].replace(/[^0-9]/g, '');
        }

        if (num.length < 9) return "Unknown 🌍";

        const pn = parsePhoneNumber('+' + num);
        if (!pn.valid || !pn.regionCode) return "Unknown 🌍";

        const flag = pn.regionCode.replace(/./g, c =>
            String.fromCodePoint(c.charCodeAt(0) + 127397)
        );

        return `${regionNames.of(pn.regionCode)} ${flag}`;
    } catch (e) {
        return "Unknown 🌍";
    }
};

// ======================================================
// 🎄 RANDOM GREETINGS & QUOTES
// ======================================================

const GREETINGS = [
    "🎄 *Merry Christmas,*",
    "🎅 *Ho Ho Ho,*",
    "⛄ *Happy Holidays,*",
    "❄️ *Season's Greetings,*",
    "🎁 *Warm wishes,*"
];

const QUOTES = [
    `💬 *"The best way to spread Christmas cheer is singing loud for all to hear."* — *Elf* 🎄`,
    `💬 *"Every gift from a friend is a wish for your happiness."* — *Richard Bach* 🎁`,
    `💬 *"Christmas is not a time nor a season, but a state of mind."* — *Calvin Coolidge* ⛄`,
    `💬 *"The joy of brightening other lives is the magic of Christmas."* — *W.C. Jones* ✨`,
    `💬 *"Maybe Christmas doesn't come from a store. Maybe Christmas means a little bit more."* — *The Grinch* 🎅`,
    `💬 *"Believe in the magic of Christmas, because it lives inside you."* — *Alpha Bot* 🎄`
];

// ======================================================
// ✨ FONT STYLER
// ======================================================

const FONT_MAP = {
    'a': '𝗮', 'b': '𝗯', 'c': '𝗰', 'd': '𝗱', 'e': '𝗲', 'f': '𝗳', 'g': '𝗴', 'h': '𝗵',
    'i': '𝗶', 'j': '𝗷', 'k': '𝗸', 'l': '𝗹', 'm': '𝗺', 'n': '𝗻', 'o': '𝗼', 'p': '𝗽',
    'q': '𝗾', 'r': '𝗿', 's': '𝘀', 't': '𝘁', 'u': '𝘂', 'v': '𝘃', 'w': '𝘄', 'x': '𝘅',
    'y': '𝘆', 'z': '𝘇',
    'A': '𝗔', 'B': '𝗕', 'C': '𝗖', 'D': '𝗗', 'E': '𝗘', 'F': '𝗙', 'G': '𝗚', 'H': '𝗛',
    'I': '𝗜', 'J': '𝗝', 'K': '𝗞', 'L': '𝗟', 'M': '𝗠', 'N': '𝗡', 'O': '𝗢', 'P': '𝗣',
    'Q': '𝗤', 'R': '𝗥', 'S': '𝗦', 'T': '𝗧', 'U': '𝗨', 'V': '𝗩', 'W': '𝗪', 'X': '𝗫',
    'Y': '𝗬', 'Z': '𝗭',
    '0': '𝟬', '1': '𝟭', '2': '𝟮', '3': '𝟯', '4': '𝟰', '5': '𝟱', '6': '𝟲', '7': '𝟳',
    '8': '𝟴', '9': '𝟵'
};

function stylish(text) {
    return text.split('').map(c => FONT_MAP[c] || c).join('');
}

// ======================================================
// 🎄 CHRISTMAS COUNTDOWN
// ======================================================

function daysUntilChristmas(now) {
    const year = now.getMonth() === 11 && now.getDate() > 25
        ? now.getFullYear() + 1
        : now.getFullYear();

    const xmas = new Date(year, 11, 25);
    const diff = Math.ceil(
        (xmas.setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400000
    );

    if (diff === 0) return "🎅 IT'S CHRISTMAS DAY! 🎁";
    if (diff < 0) return "🎉 Hope you had a merry Christmas!";

    return `🎄 ${diff} day${diff === 1 ? '' : 's'} until Christmas!`;
}

// ======================================================
// MENU SECTIONS
// ======================================================

const SECTIONS = [
  { title: '📊 GENERAL', cat: ['general', 'main'], cmds: ['menu', 'ping', 'alive', 'info', 'owner', 'repo', 'pair', 'moto'] },

  { title: '👑 OWNER', cat: ['owner'], cmds: ['update', 'restart', 'shutdown', 'eval', 'bc', 'join', 'leave', 'block', 'unblock', 'blocklist', 'pm', 'addowner', 'delowner', 'owners', 'getchannel', 'anticall', 'poststatus', 'cleartmp', 'clearsession', 'sudo', 'clear', 'tostatus', 'toviewonce', 'autobio', 'channel', 'disk', 'deljunk'] },

  { title: '👥 GROUP', cat: ['group'], cmds: ['tagall', 'kick', 'add', 'promote', 'demote', 'mute', 'unmute', 'hidetag', 'groupinfo', 'grouplink', 'getlink', 'revokelink', 'welcome on/off', 'goodbye on/off', 'antilink', 'antidemote', 'antisticker', 'antitag', 'antiforeign', 'antibot', 'antigroupmention', 'antistatusgroupmention', 'poll', 'listadmin', 'tagadmin', 'vcf', 'promoteall', 'demoteall', 'kickinactive', 'approveall', 'approve', 'disapproveall', 'invite', 'gcstatus', 'getname', 'getdeskgc', 'getppgc', 'setppgc', 'listactive', 'listinactive', 'totalmembers', 'addcode', 'delcode', 'listcode', 'removes', 'mediatag', 'ban', 'unban', 'banlist'] },

  { title: '⚙️ SETTINGS', cat: ['setting'], cmds: ['mode', 'autoread', 'autotyping', 'aut recording', 'autoreact', 'autostatus', 'antiblock', 'ghost', 'antiedit', 'antidelete', 'autoreply', 'autosticker', 'autovoice', 'dmblocker', 'antispam', 'chatbot', 'autosavestatus', 'lastseen', 'ppprivacy', 'readreceipts'] },

  { title: '📥 DOWNLOADER', cat: ['download'], cmds: ['play', 'video', 'tiktok', 'instagram', 'facebook', 'pindl', 'spotify', 'mediafire', 'gitclone', 'apk', 'ringtone', 'wallpaper', 'img', 'shazam', 'yts', 'ytpost', 'gdrive', 'movie'] },

  { title: '🔧 TOOLS', cat: ['tool'], cmds: ['calc', 'qr', 'tts', 'time', 'sticker', 'toimg', 'getpp', 'getpp2', 'setpp', 'getid', 'translate', 'weather', 'lyrics', 'removebg', 'tomp3', 'vv', 'vv2', 'url', 'take', 'steal', 'blur', 'attp', 'ttp', 'ss', 'stickertelegram', 'imgscan', 'tovideo', 'toptt', 'topdf', 'smeme', 'wasted', 'font', 'webzip', 'botip', 'debugid'] },

  { title: '🛠️ UTILITIES', cat: ['utilit'], cmds: ['save', 'delete', 'hack', 'tinyurl', 'fliptext', 'genpass', 'device', 'browse', 'fancy', 'carbon', 'obfuscate', 'tozip', 'readmore', 'ngldm'] },

  { title: '🤖 AI & IMAGE GEN', cat: ['ai', 'imagegen'], cmds: ['gpt', 'gemini', 'blackbox', 'deepseek', 'copilot', 'claude', 'perplexity', 'venice', 'dalle', 'flux', 'imagine', 'animagine', 'dreamshaper', 'pony', 'pixar', 'cartoon', 'seedream', 'toghibili'] },

  { title: '🔍 SEARCH', cat: ['search'], cmds: ['gsmarena', 'google', 'bing', 'livewallpapers', 'imdb', 'define', 'wiki'] },

  { title: '🌐 INFORMATION', cat: ['info'], cmds: ['news', 'countryinfo', 'check', 'bible', 'quran', 'inspect', 'webcrawl'] },

  { title: '🎨 PHOTO EFFECTS', cat: ['photo', 'effect', 'imageedit'], cmds: ['zombie', 'figure', 'underground', 'oldage', 'turky', 'train', 'streetwear', 'tatoo', 'satan', 'sdm', 'spirit', 'toroblox', 'mirror', 'partner', 'bf', 'gf', 'polaroid', 'punk', 'piramid', 'peci', 'island', 'mangu', 'liquor', 'mecca', 'mayan', 'maid', 'glasses', 'cambodia', 'japan', 'hijab', 'hitam', 'tupai', 'vintage'] },

  { title: '🎨 LOGO & TEXT MAKERS', cat: ['logo', 'textmaker', 'maker'], cmds: ['hacker', 'neon', 'fire', 'gold', 'logo', 'glitch', 'avenger', 'pubg', 'naruto', 'matrix', 'graffiti', '1000d', '3d', 'rainbow', 'metallic', 'ice', 'snow', 'purple', 'thunder', 'water', 'underwater', '4d', 'luxury', 'silver', 'foggyglass', 'wetglass', 'candy', 'christmas', '3dchristmas', 'sparklechristmas', 'deepsea', 'scifi', 'waterpipe', 'spooky', 'pencil', 'circuit', 'discovery', 'fiction', 'transformer', 'berry', 'magma', '3dstone', 'neonlight', 'harrypotter', 'brokenglass', 'papercut', 'watercolor', 'multicolor', 'neondevil', 'graffitibike', 'cloud', 'honey', 'fruitjuice', 'biscuit', 'wood', 'chocolate', 'strawberry', 'blood', 'dropwater', 'toxic', 'lava', 'rock', 'bloodglass', 'halloween', 'darkgold', 'joker', 'wicker', 'firework', 'skeleton', 'sand', 'glue', '1917', 'leaves'] },

  { title: '🎵 AUDIO EFFECTS', cat: ['audio'], cmds: ['deep', 'smooth', 'fat', 'blown', 'radio', 'robot', 'chipmunk', 'nightcore', 'earrape', 'bass', 'reverse', 'slow', 'fast', 'baby', 'demon'] },

  { title: '😂 EMOJI ANIMATIONS', cat: ['emoji'], cmds: ['happy', 'heart', 'angry', 'sad', 'shy', 'moon', 'confused', 'hot', 'nikal'] },

  { title: '🎮 GAMES & FUN', cat: ['game', 'fun'], cmds: ['tictactoe', 'hangman', 'guess', 'quiz', 'trivia', 'answer', 'truth', 'dare', '8ball', 'compliment', 'insult', 'flirt', 'shayari', 'simp', 'stupid', 'goodnight', 'meme', 'squidgame', 'konami', 'lovetest', 'aura', 'dice', 'roll', 'joke', 'quote', 'fact', 'flip', 'rps', 'ship', 'hug', 'emojimix', 'wcg'] },

  { title: '🎌 ANIME & REACTIONS', cat: ['anime', 'reaction'], cmds: ['waifu', 'neko', 'shinobu', 'megumin', 'aizen', 'animequote', 'anime', 'manga', 'topanime', 'topmanga', 'character', 'randomanime', 'seasonal', 'hentai 🔞', 'hentaigif 🔞', 'nom', 'poke', 'cry', 'kiss', 'pat', 'wink', 'facepalm', 'slap', 'bite'] },

  { title: '🎬 MOVIES / SERIES', cat: ['movie', 'series'], cmds: ['selectmovie', 'dlmovie', 'dlseries', 'selectseries', 'seriesinfo'] },

  { title: '⚽ FOOTBALL', cat: ['football', 'soccer', 'sport'], cmds: ['livescore', 'competitions', 'matches', 'standings', 'team', 'head2head', 'matchlist', 'teamperson', 'teammatches', 'areas'] },

  { title: '👁️ STALK', cat: ['stalk'], cmds: ['npmstalk', 'wastalk', 'igstalk', 'tiktokstalk', 'twitterstalk', 'ytstalk', 'tgstalk', 'minecraftstalk', 'xboxstalk', 'steamstalk', 'githubstalk'] },

  { title: '🐙 GITHUB', cat: ['github'], cmds: ['ghlogin', 'ghtoken', 'ghcreate', 'ghdelete', 'ghpush', 'ghpushall', 'ghcommit', 'ghfork', 'ghlist', 'ghbranches', 'ghdeletefile', 'ghcreatebranch', 'ghlogout'] },

  { title: '📺 CHANNEL', cat: ['channel'], cmds: ['createchannel', 'followchannel', 'unfollowchannel', 'updatechannelname', 'updatechannelpic', 'updatechanneldesc', 'mutechannel', 'unmutechannel', 'deletechannel'] },

  { title: '💰 FINANCE', cat: ['finance', 'money', 'currency', 'crypto'], cmds: ['currencylist', 'rates', 'exchange', 'forex'] },

  { title: '📧 TEMP MAIL / NUMBER', cat: ['temp', 'mail'], cmds: ['tempmail', 'tempinbox', 'tempnumber', 'checksms', 'listcountries'] },

  { title: '🖥️ CPANEL', cat: ['cpanel', 'panel', 'hosting'], cmds: ['addserver', 'delserver', 'listservers', 'sendpanel', '1gb…9gb', 'unli', 'admin', 'addprem', 'delprem', 'premiumlist', 'bothosting'] }
];

// ======================================================
// COMMAND REGISTRY
// ======================================================

function getRegistry() {
    try {
        const list = require('../../message').commands;
        if (!Array.isArray(list) || !list.length) return null;

        const names = new Set();

        for (const c of list) {
            names.add(String(c.command).toLowerCase());

            for (const a of c.aliases || []) {
                names.add(String(a).toLowerCase());
            }
        }

        return { list, names };
    } catch {
        return null;
    }
}

const baseName = entry => entry.split(/[\s…]/)[0].toLowerCase();

function expandRange(entry) {
    const r = /^(\d+)([a-z]+)…(\d+)([a-z]+)$/i.exec(entry);

    if (!r || r[2].toLowerCase() !== r[4].toLowerCase()) return null;

    const from = +r[1];
    const to = +r[3];

    if (to < from || to - from > 50) return null;

    return Array.from(
        { length: to - from + 1 },
        (_, i) => `${from + i}${r[2].toLowerCase()}`
    );
}

const box = (title, items) => {
    const parts = title.split(' ');
    const emoji = parts[0];
    const styledTitle = `${emoji} ${stylish(parts.slice(1).join(' '))}`;

    return `❅───「 ${styledTitle} 」───❅\n${items.map(i => `│ 🎁 .${i}`).join('\n')}\n❆───────────────❆`;
};

function sectionByCategory(category) {
    const c = String(category || '').toLowerCase().replace(/[^a-z]/g, '');

    if (!c) return null;

    return SECTIONS.find(sec =>
        (sec.cat || []).some(k => c.startsWith(k))
    ) || null;
}

function buildSections() {
    const reg = getRegistry();
    const shown = new Set();
    const listed = new Set();
    const out = [];

    for (const sec of SECTIONS) {
        for (const e of sec.cmds) {
            for (const n of (expandRange(e) || [baseName(e)])) {
                listed.add(n);
            }
        }
    }

    const auto = new Map();
    const extra = [];

    if (reg) {
        for (const c of reg.list) {
            if (c.hidden) continue;

            const all = [
                String(c.command).toLowerCase(),
                ...(c.aliases || []).map(a => String(a).toLowerCase())
            ];

            if (all.some(n => listed.has(n))) continue;

            const sec = sectionByCategory(c.category);

            if (sec) {
                if (!auto.has(sec.title)) auto.set(sec.title, []);
                auto.get(sec.title).push(c.command);
            } else if (!extra.includes(c.command)) {
                extra.push(c.command);
            }
        }
    }

    for (const sec of SECTIONS) {
        const items = [];

        for (const entry of sec.cmds) {
            const range = expandRange(entry);

            if (range) {
                const have = range.filter(n =>
                    !shown.has(n) && (!reg || reg.names.has(n))
                );

                if (!have.length) continue;

                have.forEach(n => shown.add(n));

                items.push(
                    have.length > 1
                        ? `${have[0]}…${have[have.length - 1]}`
                        : have[0]
                );

                continue;
            }

            const base = baseName(entry);

            if (shown.has(base)) continue;
            if (reg && !reg.names.has(base)) continue;

            shown.add(base);
            items.push(entry);
        }

        for (const name of auto.get(sec.title) || []) {
            if (!shown.has(name.toLowerCase())) {
                shown.add(name.toLowerCase());
                items.push(name);
            }
        }

        if (items.length) out.push(box(sec.title, items));
    }

    if (extra.length) out.push(box('🆕 MORE COMMANDS', extra));

    return out.join('\n\n');
}

// ======================================================
// GENERAL COMMANDS
// ======================================================

module.exports = [

    // ==================================================
    // MENU - ORIGINAL CODE, UNCHANGED
    // ==================================================

    {
        command: "menu",
        aliases: ["help", "commands"],
        category: "general",
        execute: async (sock, m, { send }) => {
            try {
                const loadMsg = await sock.sendMessage(m.chat, {
                    text: "🎄 *Preparing your gift...* 🎁\n\n⛄ ░░░░░░░░░░ 0%"
                }, { quoted: m });

                await new Promise(resolve => setTimeout(resolve, 450));

                await sock.sendMessage(m.chat, {
                    text: "❄️ *Wrapping presents...* 🎁\n\n🎅 ▓▓▓▓▓░░░░░ 50%",
                    edit: loadMsg.key
                });

                await new Promise(resolve => setTimeout(resolve, 450));

                await sock.sendMessage(m.chat, {
                    text: "🎅 *Merry Christmas! Here is your menu.* 🎄\n\n⭐ ▓▓▓▓▓▓▓▓▓▓ 100%",
                    edit: loadMsg.key
                });

                const now = new Date();
                const time = now.toLocaleTimeString();
                const date = now.toLocaleDateString();
                const pushname = m.pushName || "User";
                const uptime = runtime(process.uptime());
                const country = await getCountry(m, sock);
                const xmas = daysUntilChristmas(now);
                const greeting = R(GREETINGS);
                const quote = R(QUOTES);

                const menu = `
❄️⋆｡‧˚ʚ 🎄 ${config.settings.title} 🎄 ɞ˚‧｡⋆❄️

${greeting} ${pushname.split(' ')[0]}! 🎁

👤 *User:* ${pushname}
🌍 *Country:* ${country}
🕒 *Time:* ${time}
📅 *Date:* ${date}
⚡ *Uptime:* ${uptime}

🎅 ${xmas} 🎁

❆━━━━━━━━━━━━━━━━━━❆

${buildSections()}

${quote}

${config.settings.footer}

🎄 Merry Christmas from ${config.settings.title}! ❄️✨
`;

                let image = null;

                try {
                    image = await getMenuImg();
                } catch (e) {
                    console.log("Menu image error:", e.message);
                }

                if (image) {
                    await send({ image, caption: menu });
                } else {
                    await send({ text: menu });
                }

            } catch (err) {
                console.log("Menu error:", err);

                await sock.sendMessage(
                    m.chat,
                    { text: "❌ Menu failed to load" },
                    { quoted: m }
                );
            }
        }
    },

    // ==================================================
    // PING - UPGRADED
    // ==================================================

    {
        command: "ping",
        aliases: ["p"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const latency = m.messageTimestamp
                ? Math.max(
                    0,
                    Date.now() - (Number(m.messageTimestamp) * 1000)
                )
                : null;

            const bars = latency === null
                ? "N/A"
                : latency < 200
                    ? "▰▰▰▰▰ Excellent"
                    : latency < 500
                        ? "▰▰▰▱▱ Good"
                        : latency < 1000
                            ? "▰▰▱▱▱ Fair"
                            : "▰▱▱▱▱ Slow";

            const text = `
⚡ *${config.settings?.title || "ALPHA XMD"} — PING*

🚀 *Response:* ${latency === null ? "Unavailable" : `${latency} ms`}
📡 *Connection:* ${bars}
🟢 *Status:* Online

> Powered by Alpha XMD.
`;

            return reply(text.trim());
        }
    },

    // ==================================================
    // ALIVE - UPGRADED
    // ==================================================

    {
        command: "alive",
        aliases: ["online", "test"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const memory = process.memoryUsage();
            const uptime = runtime(process.uptime());

            const heap = (memory.heapUsed / 1024 / 1024).toFixed(2);
            const rss = (memory.rss / 1024 / 1024).toFixed(2);
            const external = (memory.external / 1024 / 1024).toFixed(2);

            const text = `
╭━━〔 ⚡ *${config.settings?.title || "ALPHA XMD"}* 〕━━╮
┃
┃ 🟢 *Status:* Fully Online
┃ ⏳ *Uptime:* ${uptime}
┃ 🧠 *Heap Memory:* ${heap} MB
┃ 💾 *RAM Usage:* ${rss} MB
┃ 📦 *External Memory:* ${external} MB
┃ 🔧 *Node.js:* ${process.version}
┃ 💻 *Platform:* ${os.platform()}
┃
╰━━━━━━━━━━━━━━━━━━╯

> Alpha XMD is active and ready.
`;

            return reply(text.trim());
        }
    },

    // ==================================================
    // INFO - UPGRADED
    // ==================================================

    {
        command: "info",
        aliases: ["botinfo", "status"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const memory = process.memoryUsage();

            const owner = String(config.owner?.[0] || "Unknown");
            const ownerNumber = owner.replace(/[^0-9]/g, "");
            const ownerTag = ownerNumber
                ? `@${ownerNumber}`
                : "Not configured";

            const ownerJid = ownerNumber
                ? `${ownerNumber}@s.whatsapp.net`
                : null;

            const text = `
╭━━〔 🤖 *BOT INFORMATION* 〕━━╮
┃
┃ 🤖 *Name:* ${config.settings?.title || "Alpha XMD"}
┃ 👑 *Owner:* ${ownerTag}
┃ 🟢 *Status:* Online
┃ ⏳ *Uptime:* ${runtime(process.uptime())}
┃
┃ ⚙️ *SYSTEM DETAILS*
┃ 💻 *Platform:* ${os.platform()}
┃ 🖥️ *Architecture:* ${os.arch()}
┃ 🔧 *Node.js:* ${process.version}
┃ 🧠 *Heap:* ${(memory.heapUsed / 1048576).toFixed(2)} MB
┃ 💾 *RAM:* ${(memory.rss / 1048576).toFixed(2)} MB
┃
╰━━━━━━━━━━━━━━━━━━━━╯

> Developed and maintained by Alpha.
`;

            return reply(text.trim(), {
                mentions: ownerJid ? [ownerJid] : []
            });
        }
    },

    // ==================================================
    // OWNER - CONTACT CARD + DIRECT CHAT LINK
    // ==================================================

    {
        command: "owner",
        aliases: ["creator", "dev"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const ownerNumber = "263784969735";
            const ownerName = "Alpha";

            const vcard = [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${ownerName}`,
                "ORG:Alpha XMD",
                `TEL;type=CELL;type=VOICE;waid=${ownerNumber}:+${ownerNumber}`,
                "END:VCARD"
            ].join("\n");

            try {
                await sock.sendMessage(
                    m.chat,
                    {
                        contacts: {
                            displayName: ownerName,
                            contacts: [
                                {
                                    displayName: ownerName,
                                    vcard
                                }
                            ]
                        }
                    },
                    { quoted: m }
                );

                return await sock.sendMessage(
                    m.chat,
                    {
                        text: `💬 *Message Alpha directly:*\nhttps://wa.me/${ownerNumber}`
                    },
                    { quoted: m }
                );

            } catch (error) {
                console.error("[OWNER CONTACT ERROR]", error);
                return reply(
                    `❌ Could not send the owner contact card.\n\n📞 Owner: +${ownerNumber}\n💬 https://wa.me/${ownerNumber}`
                );
            }
        }
    },

    // ==================================================
    // MOTO - ALPHA XMD MOTTO
    // ==================================================

    {
        command: "moto",
        aliases: ["motto", "tagline"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const text = `
╭━━━〔 ⚡ *ALPHA XMD* 〕━━━╮
┃
┃  "Built with intelligence.
┃   Driven by innovation.
┃   Defined by execution."
┃
┃  ⚙️ *Code. Create. Conquer.*
┃
╰━━━━━━━━━━━━━━━━━━━━╯
`;

            return reply(text.trim());
        }
    },

    // ==================================================
    // REPO - PRIVATE REPOSITORY MESSAGE
    // ==================================================

    {
        command: "repo",
        aliases: ["source", "github", "sc"],
        category: "general",
        execute: async (sock, m, { reply }) => {
            const ownerNumber = "263784969735";
            const botName = config.settings?.title || "Alpha XMD";

            const text = `
╭━━〔 🔒 *${botName} REPOSITORY* 〕━━╮
┃
┃ 🔐 *Source Code:* Private
┃ 🛠️ *Development:* In Progress
┃ 👑 *Maintainer:* Alpha
┃
┃ The repository is currently private
┃ while development is ongoing.
┃
┃ 📩 *Want access or information?*
┃ Contact the owner directly:
┃
┃ 👤 *Owner:* Alpha
┃ 📞 *Contact:* +${ownerNumber}
┃ 🔗 https://wa.me/${ownerNumber}
┃
╰━━━━━━━━━━━━━━━━━━━━╯

> Thank you for your interest in Alpha XMD.
`;

            return reply(text.trim());
        }
    },

    // ==================================================
    // PAIR - ORIGINAL CODE, UNCHANGED
    // ==================================================

    {
        command: "pair",
        aliases: ["pairing", "session"],
        category: "general",
        execute: async (sock, m, { args, reply }) => {
            if (!args[0]) return reply("❌ Provide a phone number with country code!\n\n📌 Example: .pair 263784969735");
            const rawNumber = args[0].replace(/[^0-9]/g, "");
            if (!/^\d{10,15}$/.test(rawNumber)) return reply("❌ Invalid phone number. Use 10–15 digits with country code.");
            if (typeof global.pairAccount !== "function") {
                return reply("❌ Pairing service is not ready. Please try again shortly.");
            }

            await reply(`🔐 Requesting a WhatsApp pairing code for +${rawNumber}... Please wait.`);
            try {
                await global.pairAccount(rawNumber, {
                    onCode: async formatted => reply(
                        `✅ *Pairing Code Ready*\n\n📞 *Number:* +${rawNumber}\n🔢 *Code:* *${formatted}*\n\n⏱️ The code expires shortly.\n📱 Open WhatsApp → Linked devices → Link with phone number → Enter this code.`
                    ),
                    onConnected: async () => reply(
                        `🎉 *Successfully connected +${rawNumber}!*\n\nYour Alpha XMD account is starting now.`
                    ),
                    onError: async err => reply(`❌ Pairing failed: ${err.message || String(err)}`)
                });
            } catch (err) {
                return reply(`❌ ${err.message || String(err)}`);
            }
        }
    }
];