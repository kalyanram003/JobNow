/**
 * AI client dispatcher — calls the selected AI model with a given prompt.
 * API keys are always read from localStorage, never hardcoded.
 */

function stripJsonFences(raw) {
    return raw
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
}

export async function callAI(model, apiKey, prompt) {
    let raw = '';

    if (model === 'claude') {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 4096,
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Claude API error ${res.status}: ${err}`);
        }
        const data = await res.json();
        raw = data.content[0].text;

    } else if (model === 'gpt4o') {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'gpt-4o',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 4096,
            }),
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`GPT-4o API error ${res.status}: ${err}`);
        }
        const data = await res.json();
        raw = data.choices[0].message.content;

    } else if (model === 'gemini') {
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                }),
            }
        );
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Gemini API error ${res.status}: ${err}`);
        }
        const data = await res.json();
        raw = data.candidates[0].content.parts[0].text;

    } else if (model === 'grok') {
        const res = await fetch('https://api.x.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'grok-beta',
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Grok API error ${res.status}: ${err}`);
        }
        const data = await res.json();
        raw = data.choices[0].message.content;

    } else if (model === 'mistral') {
        const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'mistral-large-latest',
                messages: [{ role: 'user', content: prompt }],
            }),
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Mistral API error ${res.status}: ${err}`);
        }
        const data = await res.json();
        raw = data.choices[0].message.content;

    } else {
        throw new Error(`Unknown model: "${model}"`);
    }

    const cleaned = stripJsonFences(raw);
    return JSON.parse(cleaned);
}
