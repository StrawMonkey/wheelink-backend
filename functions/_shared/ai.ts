const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const OPENAI_API_ORG = Deno.env.get("OPENAI_API_ORG") || "";

export const generate = async (
  messages: { role: "user" | "system" | "assistant"; content: string }[],
) => {
  const f = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "OpenAI-Organization": OPENAI_API_ORG,
      Authorization: "Bearer " + OPENAI_API_KEY,
      "Content-Type": "application/json",
    } as any,
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature: 1,
      max_tokens: 2048,
      stream: false,
      n: 1, // One choice
    }),
  });

  if (!f.ok) throw f;

  return f.json();
};

type ToneType =
  | "casual"
  | "serious"
  | "playful"
  | "humorous"
  | "sarcastic"
  | "emotional"
  | "objective"
  | "subjective"
  | "positive"
  | "netural"
  | "informative";

export const writeAboutLocation = async (
  text: string,
  wordCount: number,
  tone: ToneType = "informative",
) => {
  const r = await generate([
    {
      role: "system",
      content: `You will be provided a location and its coordinates. Write a ${wordCount} word ${tone} text about the location`,
    },
    {
      role: "user",
      content: text,
    },
  ]);

  if (!r.choices?.length || !r.choices[0].message?.content) return r;

  return r.choices[0].message.content;
};

// export const translate = async (text: string,
//   wordCount: number,
//   language: string = "english") => {
//   const r = await generate([
//     {
//       "role": "system",
//       "content": `You will be provided a string. Translate it to ${language} if its not already. If you cant translate it return the original string`,
//     },
//     {
//       "role": "user",
//       "content": text,
//     },
//   ]);

//   if (!r.choices?.length || !r.choices[0].message?.content) return r;

//   return r.choices[0].message.content;
// };
export const rewriteText = async (
  text: string,
  wordCount: number,
  tones = [
    "casual",
    "serious",
    "playful",
    "humorous",
    "sarcastic",
    "emotional",
    "objective",
    "subjective",
    "positive",
    "netural",
    "informative",
  ],
) => {
  if (!tones.length)
    tones = [
      "casual",
      "serious",
      "playful",
      "humorous",
      "sarcastic",
      "emotional",
      "objective",
      "subjective",
      "positive",
      "netural",
      "informative",
    ];
  const r = await generate([
    {
      role: "system",
      content: `You will be provided a text. ${
        tones.length === 1
          ? `Rewrite it in a ${tones[0]} tone`
          : `Rewrite it in one of the tones ${tones.join(", ")} `
      } in simple English. Remove any identifiable data, make it no longer than ${wordCount} words and dont reveal what tone it is written in.`,
    },
    {
      role: "user",
      content: text,
    },
  ]);

  if (!r.choices?.length || !r.choices[0].message?.content) return r;

  return r.choices[0].message.content;
};

export function randomDate(start: Date, end: Date) {
  const startDate = start.getTime();
  const endDate = end.getTime();

  const randomTime = Math.random() * (endDate - startDate) + startDate;
  const randomDate = new Date(randomTime);

  return randomDate;
}
