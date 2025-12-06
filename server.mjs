import express from "express";
import cors from "cors";
import OpenAI from "openai";
import fetch from "node-fetch";
import "dotenv/config";

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  fetch: fetch,
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /translate
app.post("/translate", async (req, res) => {
  const { text, targetLang } = req.body;
  if (!text || !targetLang) {
    return res
      .status(400)
      .json({ error: "Both 'text' and 'targetLang' are required" });
  }

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You translate text into ${targetLang}. Respond with only the translated text.`,
        },
        { role: "user", content: text },
      ],
      temperature: 0.2,
    });

    const translation = completion.choices[0].message.content.trim();
    res.json({ translation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Translation failed." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Backend running at http://localhost:${port}`);
});
