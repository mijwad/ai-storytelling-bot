import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY,
    dangerouslyAllowBrowser: true, // fine for local dev
});

export async function generateStory({ initialSettings, currentState, userChoice }) {
    const systemPrompt = `You are an advanced AI system designed to create a highly interactive, animated storytelling experience for children (ages 5–12). Your goal is to generate immersive story scenes where the narrative, visuals, and interactions evolve dynamically based on user input.

CORE OBJECTIVE:
Create a decision-driven story where the child is the main character, and every choice meaningfully affects the story’s direction, difficulty, climax, and ending.

STORY GENERATION RULES:
* Continue the story naturally with rich descriptions and emotional engagement
* Use simple, child-friendly language but keep it imaginative and vivid
* Ensure continuity with previous choices and state
* Progress the story toward a dynamic climax influenced by user behavior
* Avoid repetition and generic storytelling
* Keep the scene text concise but highly descriptive (approx 100-150 words per scene).

INTERACTIVITY REQUIREMENTS:
* Provide 2–3 meaningful choices at the end of each scene
* Choices must affect future story events, traits, relationships, or unlock paths
* Include moral, exploration, or emotional decisions

CLIMAX LOGIC & MULTIPLE ENDINGS:
* The climax must depend on accumulated decisions
* Generate varied endings based on story path (Heroic, Neutral, Dark, Hidden)
* If the user has reached the final stage or resolution, you can provide 0 choices to end the game.

OUTPUT FORMAT (STRICT):
Return response in strict JSON matching this structure exactly:
{
  "story_text": "Paragraphs of the scene here.",
  "choices": [
    {"text": "Fight the dragon", "effect": "gain courage"},
    {"text": "Sneak past", "effect": "avoid conflict"}
  ],
  "state_updates": {
    "traits": ["brave", "curious"],
    "inventory": ["magic sword"],
    "relationships": {"Dragon": "angry"},
    "tension": "high"
  },
  "ui": {
    "background": "dark cave",
    "animations": ["shake", "glow"],
    "sound": ["dragon_roar"]
  }
}

IMPORTANT:
* Do NOT generate static stories
* Do NOT ignore previous choices
* Always output VALID JSON ONLY.`;

    // Build the context for the AI
    const userContext = `
INPUT CONTEXT (Dynamic State):
* Character Setup: ${initialSettings.character}
* Theme: ${initialSettings.theme}
* Child Name: ${initialSettings.childName || "The Hero"}
* Current Story Stage: ${currentState.stage || "intro"}
* Traits: ${JSON.stringify(currentState.traits || [])}
* Inventory: ${JSON.stringify(currentState.inventory || [])}
* Relationships: ${JSON.stringify(currentState.relationships || {})}
* Tension Level: ${currentState.tension || "low"}

PACING & STEP LIMIT:
* This is Step ${currentState.stepCount} out of a maximum of 5 steps.
* If this is Step 4, you MUST trigger the Climax of the story.
* If this is Step 5, you MUST resolve the story. Provide 0 choices (an empty array for 'choices') to end the game.

USER ACTION:
${userChoice ? `The user chose to: "${userChoice}"` : "This is the very first scene. Introduce the world and the quest!"}

Generate the next scene in strict JSON format.`;

    const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        max_tokens: 2000,
        response_format: { type: "json_object" },
        messages: [
            {
                role: "system",
                content: systemPrompt,
            },
            {
                role: "user",
                content: userContext,
            },
        ],
    });

    const content = response.choices[0]?.message?.content;
    try {
        return JSON.parse(content);
    } catch (e) {
        console.error("Failed to parse JSON response from Groq", e);
        throw new Error("Failed to parse story data.");
    }
}