const MODEL = 'claude-sonnet-4-6';
const API_URL = 'https://api.anthropic.com/v1/messages';

export async function generateSummary(
  title: string,
  description: string | null,
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    throw new Error('Anthropic API key not configured.');
  }

  const articleText = description
    ? `Title: "${title}"\nDescription: "${description}"`
    : `Title: "${title}"`;

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content:
            `Write a punchy, engaging soccer news summary in EXACTLY 60 words. ` +
            `Use vivid language, active voice, and football terminology. ` +
            `Output ONLY the summary — no labels, no quotes, nothing else.\n\n` +
            articleText,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any)?.error?.message ?? `Anthropic API error ${response.status}`);
  }

  const data = await response.json();
  return (data.content[0].text as string).trim();
}
