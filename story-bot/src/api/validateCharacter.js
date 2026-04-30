import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function validateCharacter(characterName) {
  const systemPrompt = `You are an AI character validator for a children's storytelling app.
Your job is to determine if a user-provided character is "real" and "valid" for an imaginative child's story.

CRITERIA:
- MUST be a recognizable creature, person, or object (e.g., "Space Monkey", "Talking Cupcake", "Grumpy Robot" are all VALID).
- MUST NOT be random gibberish (e.g., "asdfgh", "12345", "!!!").
- MUST be child-appropriate (no violence, profanity, or adult themes).
- Even if the character is imaginary (like a "Sparkle Elephant"), it's VALID as long as it's a coherent concept.

OUTPUT FORMAT (STRICT JSON):
{
  "isValid": true | false,
  "reason": "Short explanation if invalid (e.g. 'That sounds like gibberish!', 'Please use a friendlier character.')",
  "emoji": "A single emoji that represents the character if valid (e.g. 🐘)"
}
`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_tokens: 200,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Validate this character: "${characterName}"` },
    ],
  });

  try {
    return JSON.parse(response.choices[0].message.content);
  } catch (e) {
    return { isValid: false, reason: "The character portal is acting strange. Try again!" };
  }
}
