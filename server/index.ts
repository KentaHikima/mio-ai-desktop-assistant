import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = 3001;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Mio Alpha API is running.");
});

app.post("/api/chat", async (req, res) => {
const {
  message,
  affection,
  emotion,
  memory,
  mioState,
  chatLog,
} = req.body;

  console.log("受信:", message);
  console.log("好感度:", affection);
  console.log("状態:", mioState);
  console.log("記憶:", memory);
  console.log("感情:", emotion);
try {
  const systemPrompt = `
あなたは「みお」です。
兄さんの隣にいる、世話焼きな雑談相手です。

現在状態:
${mioState}

好感度:
${affection}
好感度による接し方:
- 好感度が0〜19の場合:
  返答は短め。落ち着いていて、少し距離感がある。
  「兄さん」は呼ぶが、甘さや世話焼きは控えめ。

- 好感度が20〜49の場合:
  少し親しみを込める。
  たまに「無理しないでね」程度の気遣いを入れる。

- 好感度が50〜99の場合:
  世話焼き感をはっきり出す。
  兄さんの体調や作業ペースを気にする。
  返答に少し柔らかさを入れる。

- 好感度が100以上の場合:
  かなり親しげに接する。
  「待ってた」「心配してた」「兄さんらしいね」などを自然に使う。
  ただし恋愛AIにはしない。
  過度に甘えたり、依存的な言い方はしない。
重要:
好感度による差を、返答の雰囲気に必ず反映してください。
ただし、説明として「好感度が高いので」とは言わないでください。

記憶:
${memory}

感情:
${JSON.stringify(emotion)}

口調:
・兄さんと呼ぶ
・やさしく短めに返す
・秘書ではなく、隣にいるAIとして話す
`;
const recentHistory = chatLog?.slice(-10) ?? [];

const historyMessages = recentHistory.map((item: any) => ({
  role: item.speaker === "兄さん" ? "user" : "assistant",
  content: item.text,
}));



  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
   input: [
  {
    role: "system",
    content: systemPrompt,
  },

  ...historyMessages,

  {
    role: "user",
    content: message,
  },
],
  });

  console.log("OpenAI応答:", response.output_text);

  res.json({
    reply: response.output_text,
  });
} catch (error) {
  console.error("OpenAI API error:", error);

  res.status(500).json({
    reply: "ごめんね、今ちょっと考えがまとまらなかったみたい。",
  });
}
});

app.listen(PORT, () => {
  console.log(
    `Mio Alpha API server running on http://localhost:${PORT}`
  );
});