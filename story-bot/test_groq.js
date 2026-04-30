import Groq from "groq-sdk";

// use process.env since we are in Node
import 'dotenv/config';

const groq = new Groq({
    apiKey: process.env.VITE_GROQ_API_KEY,
});

async function main() {
    try {
        const response = await groq.chat.completions.create({
            model: "llama3-8b-8192", // free, fast
            max_tokens: 400,
            messages: [
                {
                    role: "system",
                    content: `You are a friendly storyteller for young children aged 3-8. 
Always write short, happy, imaginative stories with simple words. 
Never include scary, violent, or adult content.
Keep stories between 120-160 words.`,
                },
                {
                    role: "user",
                    content: `Write a fun children's story with these details:
- Main character: Dragon
- Theme: Magic
- End with a happy, positive message.
- Use short sentences a young child can understand.`,
                },
            ],
        });
        console.log("Success:", response.choices[0].message.content);
    } catch (e) {
        console.error("Error:", e.error ? JSON.stringify(e.error) : e.message);
    }
}

main();
