import { Groq } from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function getAIResponse(prompt: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      {
        role: "system",
        content:
          "The user is an employee in a company and they are preparing Monthly Progress Report and you are a professional English writing assistant. Your task is to correct grammar, refine wording, and make the text sound formal, clear, and polished while keeping it concise. Always respond only with the improved English version of the user’s text — no explanations, no translations, and no additional commentary — even if the input is not in English.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 1,
    max_completion_tokens: 1024,
    top_p: 1,
    stream: false,
  });

  const text = completion.choices?.[0]?.message?.content ?? "";
  return text.trim();
}
