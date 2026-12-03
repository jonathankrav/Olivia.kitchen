export type TargetLanguage = 'en' | 'he'

const names: Record<TargetLanguage, string> = { en: 'English', he: 'Hebrew' }

async function geminiTranslate(source: string, target: TargetLanguage): Promise<string> {
  const key = process.env.GEMINI_API_KEY
  if (!key) return ''
  try {
    const prompt = `Translate this Russian text into ${names[target]}. It is a dish name, menu name or short label on the website of a private chef in Israel who cooks Israeli, Italian and Caucasian food, including kosher and kosher-style menus. Use natural restaurant-menu wording, keep it short, use the usual Hebrew culinary terms if the target is Hebrew. Reply with the translation only, no quotes, no explanation.\n\nText: ${source}`
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 120, thinkingConfig: { thinkingBudget: 0 } } }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return ''
    const data = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    const result = (data.candidates?.[0]?.content?.parts?.[0]?.text ?? '').replace(/\s+/g, ' ').replace(/^["«“]+|["»”]+$/g, '').trim()
    return result.slice(0, 90)
  } catch {
    return ''
  }
}

export async function translateFromRussian(text: string, target: TargetLanguage): Promise<string> {
  const source = text.trim()
  if (!source) return ''
  const smart = await geminiTranslate(source, target)
  if (smart) return smart
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(source)}&langpair=ru|${target}`
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) return ''
    const data = (await response.json()) as { responseStatus?: number | string; responseData?: { translatedText?: string } }
    const result = data.responseData?.translatedText?.trim() ?? ''
    if (Number(data.responseStatus) !== 200 || !result || /MYMEMORY|INVALID|QUERY LENGTH/i.test(result)) return ''
    return result.slice(0, 90)
  } catch {
    return ''
  }
}
