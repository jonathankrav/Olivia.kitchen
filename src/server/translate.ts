export type TargetLanguage = 'en' | 'he'

export async function translateFromRussian(text: string, target: TargetLanguage): Promise<string> {
  const source = text.trim()
  if (!source) return ''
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
