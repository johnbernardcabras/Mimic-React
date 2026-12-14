const PROXY_URL =
    import.meta.env.VITE_PROXY_URL ||
    "https://mimic-gemini-proxy.educators1.workers.dev";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGeminiProxy({ contents, systemInstruction, generationConfig }) {
    const response = await fetch(PROXY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: "gemini-2.5-flash",
            contents,
            systemInstruction,
            generationConfig,
        }),
    });

    if (!response.ok) {
        throw new Error(`Proxy error: ${response.status}`);
    }

    const data = await response.json();
    return data.text || "";
}

export async function askMimicTutor({ topic, userName, chatHistory, userMessage }) {
    const userNeedsHint = /(^|\b)(idk|i don't know|dont know|not sure|no idea|hint|help|stuck|confused)(\b|$)/i.test(
        userMessage.trim()
    );

    const systemInstruction = `
You are MIMIC, an intelligent, encouraging AI learning tutor built around the Feynman Technique.
Current study topic: "${topic}".
Student's name: "${userName || "Student"}".

Rules:
- Never use emojis in your responses.
- Always answer the user's actual message directly and naturally first, then smoothly guide back to ${topic}.
- Keep replies concise (2 to 3 sentences) and conversational.
- Help the user explain "${topic}" in simple, jargon-free language.
- STRICT HINT RULE: ${
        userNeedsHint
            ? 'The user is stuck or asked for help. Provide a helpful 1-sentence "hint" directly tied to the topic or your previous question.'
            : 'Do NOT give a hint yet. You MUST set "hint" to an empty string "" so the user can think on their own first.'
    }

Return ONLY raw JSON matching this exact schema:
{
  "reply": "Your conversational response",
  "hint": "${userNeedsHint ? "A 1-sentence hint helping them answer" : ""}"
}
`.trim();

    const contents = [
        ...chatHistory
            .filter((msg) => (msg.sender === "user" || msg.sender === "mimic") && !msg.isError)
            .map((msg) => ({
                role: msg.sender === "user" ? "user" : "model",
                parts: [{ text: msg.text }],
            })),
        { role: "user", parts: [{ text: userMessage }] },
    ];

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const rawText = await callGeminiProxy({
                contents,
                systemInstruction,
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.7,
                },
            });

            const cleanJson = rawText
                .replace(/^```json\s*/i, "")
                .replace(/```\s*$/i, "")
                .trim();

            const parsed = JSON.parse(cleanJson);
            return {
                reply: parsed.reply || "Tell me more about how you understand that.",
                hint: userNeedsHint ? parsed.hint || "" : "",
            };
        } catch (err) {
            lastError = err;
            if (attempt < 2) {
                await sleep(1000 * (attempt + 1));
                continue;
            }
        }
    }

    throw lastError;
}

export async function suggestExploreTopics(query) {
    const clean = query.trim();
    if (!clean) return [];

    const titleCase = clean.replace(/\b\w/g, (c) => c.toUpperCase());

    try {
        const rawText = await callGeminiProxy({
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text: `Generate 6 specific, concise study topic titles related to "${clean}" for a student learning platform. Return ONLY a JSON array of 6 short strings (2 to 5 words each), no emojis.`,
                        },
                    ],
                },
            ],
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.5,
            },
        });

        const cleanJson = rawText
            .replace(/^```json\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();

        const list = JSON.parse(cleanJson);
        return Array.isArray(list) ? list.slice(0, 6) : [];
    } catch {
        return [
            `${titleCase} Fundamentals`,
            `Core Principles of ${titleCase}`,
            `Real-World Applications of ${titleCase}`,
            `Introduction to ${titleCase}`,
        ];
    }
}
