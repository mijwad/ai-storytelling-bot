import { config } from "dotenv";
import Groq from "groq-sdk";

config({ path: "./story-bot/.env" });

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
                    content: "test",
                },
                {
                    role: "user",
                    content: "test",
                },
            ],
        });
        console.log("Success:", response.choices[0].message.content);
    } catch (e) {
        console.error("Error:", e.response?.error || e.message);
    }
}

main();
