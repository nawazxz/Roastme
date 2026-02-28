import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { input, mode } = await req.json();

    if (!input) {
      return NextResponse.json({ error: 'Input is required' }, { status: 400 });
    }

    const styles: Record<string, string> = {
      gentle: "Be warm and gently teasing like a supportive mentor noticing issues.",
      savage: "Be brutally savage and sarcastic like a senior dev who has seen too many bad portfolios.",
      gordon: "Channel Gordon Ramsay: CAPS, food metaphors, extreme drama, act like this portfolio personally offended you.",
    };

    const style = styles[mode] || styles.savage;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY || "",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1000,
        system: `You are a hilarious AI portfolio roaster. Respond ONLY in valid JSON (no markdown, no code fences):\n{"score":<integer 1-10>,"roast":"<funny 3-5 sentence roast referencing specific details>","serious":"<3-5 bullet points each starting with • on a new line>"}\nStyle: ${style}`,
        messages: [{ role: "user", content: `Roast this portfolio:\n\n${input}` }],
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Anthropic API Error:", errorText);
      return NextResponse.json({ error: 'Failed to fetch from Anthropic' }, { status: res.status });
    }

    const data = await res.json();
    const text = (data.content?.[0]?.text || "").replace(/```json|```/g, "").trim();
    return NextResponse.json(JSON.parse(text));
  } catch (error) {
    console.error("Route error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
