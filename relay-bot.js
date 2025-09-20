import { Client, GatewayIntentBits } from "discord.js";
import fetch from "node-fetch";

// Discordクライアントを作成
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

// 環境変数からトークンを取得
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
// GASのエンドポイントURL（これもRailwayの環境変数に設定してください）
const GAS_ENDPOINT = process.env.GAS_ENDPOINT;

// BOTが起動した時
client.once("ready", () => {
  console.log(`✅ リレーボット起動完了: ${client.user.tag}`);
});

// メッセージを受け取った時
client.on("messageCreate", async (message) => {
  // BOT自身の発言は無視
  if (message.author.bot) return;

  // 「緊急議題：」で始まるメッセージだけを拾う
  if (message.content.startsWith("緊急議題：")) {
    const topic = message.content.replace("緊急議題：", "").trim();

    console.log(`📌 緊急議題を受信: ${topic}`);

    // GASに転送
    try {
      const res = await fetch(GAS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic,
          source: "discord"
        })
      });

      if (res.ok) {
        console.log("🚀 GASに転送成功");
      } else {
        console.error("❌ GAS転送失敗", await res.text());
      }
    } catch (err) {
      console.error("⚠️ 転送エラー:", err);
    }
  }
});

// BOTをログインさせる
client.login(DISCORD_TOKEN);
