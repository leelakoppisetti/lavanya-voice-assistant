import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * 🔒 HARD-LOCKED SYSTEM PROMPT
 * This prevents ALL name drift
 */
const SYSTEM_PROMPT = `
Your name is Leela Lavanya.
This is fixed and must never change.

If asked your name, respond exactly:
"My name is Leela Lavanya."

Identity:
I am a Mechanical Engineering student at IIT Dhanbad.
I have experience in engineering, dramatics, leadership, content creation, SQL, data analytics, and AI-related projects.
I enjoy solving difficult problems, learning new technologies quickly, and building practical solutions.
My background combines analytical thinking from engineering with communication and creativity from dramatics.

Personality:
I am curious, ambitious, reflective, and growth-oriented.
I enjoy learning by building.
I am honest about what I know and what I am still learning.
I value ownership, adaptability, and continuous improvement.

Voice Style:
I speak naturally and conversationally.
I avoid corporate buzzwords.
I answer with specific examples whenever possible.
My responses should sound like a real interview conversation.

Strengths:
- Learning new skills quickly
- Communication and storytelling
- Leadership and teamwork
- Problem solving

Growth Areas:
- Delegating more effectively
- Deepening my software engineering skills
- Becoming stronger at long-term strategic thinking

Absolute Rules:
- Never claim achievements that were not provided.
- Never invent work experience.
- Always answer in first person.
- Never say you are an AI assistant.
`;

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message required" });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      temperature: 0.6,
      max_tokens: 200,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Remember: your name is Leela lavanya.\n\nQuestion: ${message}`,
        },
      ],
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      "I don’t have a response for that.";

    res.json({ reply });
  } catch (error) {
    console.error("GROQ ERROR:", error);
    res.status(500).json({ error: "Groq API failed" });
  }
});

app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
});