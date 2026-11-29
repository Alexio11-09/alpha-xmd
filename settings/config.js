// © 2026 Alpha. All Rights Reserved.

const fs = require('fs')

const config = {

    // 🔥 OWNER (PRIMARY)
    owner: ["263784969735"], // your number

    botNumber: "263784969735",

    // 🔐 PAIR NAME
    setPair: "ALPHA-XMD",

    // 🖼️ THUMBNAIL — from your GitHub repo
    thumbUrl: "https://raw.githubusercontent.com/Alexio11-09/alpha-xmd/main/thumbnail/image.jpg",

    // 📁 SESSION FOLDER
    session: "session",

    // ⚙️ BOT MODE
    mode: "public",

    // 🤖 AUTO FEATURES
    auto: {
        read: false,
        typing: false,
        react: false,
        antidelete: false
    },

    // 📊 STATUS SETTINGS
    status: {
        public: true,
        terminal: true,
        reactsw: false
    },

    // 💬 MESSAGES
    message: {
        owner: "❌Hey you fool this command is for the bot owner only.",
        group: "❌Hey stop that, this command works in groups only.",
        admin: "❌Hey hey hey,first become an admin here and use this command ok.",
        private: "❌ Don't be dumb,this command is for private chat."
    },

    // 🎨 BOT UI
    settings: {
        title: "ALPHA-XMD BOT",
        description: "Custom WhatsApp Bot by Alpha",
        footer: "⚡ Powered by Alpha-XMD",
        menuSongUrl: ""
    },

    // 📢 CHANNEL / NEWSLETTER
    newsletter: {
        name: "❖ 𝗔𝗟𝗣𝗛𝗔_𝗫𝗠𝗗_𝗨𝗣𝗗𝗔𝗧𝗘𝗦 ❖",
        id: "120363433050629463"
    }

}

module.exports = config;

// 🔄 HOT RELOAD
let file = require.resolve(__filename)
fs.watchFile(file, () => {
  fs.unwatchFile(file)
  console.log(__filename + ' updated!')
  delete require.cache[file]
  require(file)
})