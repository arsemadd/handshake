export const SIMULATED_HABESHA_PROPOSAL = `Habesha Coffee proposal (simulated)

This is a fake Day 19 file. It is not a real client document.

Scope in this proposal:
- Cooking recipe page
- Amharic copy
- Contact form

Price written in this proposal: ETB 676.98
No payment gateway.
Timeline written here: 4 weeks.
Out of scope: online shop and card payments.`

export const SIMULATED_HABESHA_CONFLICT = `Habesha Coffee revised note (simulated)

This second fake file disagrees with the first proposal.
Price written in this note: ETB 900
Amharic copy is not included.
Contact form stays in scope.`

export const chunkText = (text: string) => {
  const cleaned = text.replace(/\r\n/g, "\n").trim()
  if (!cleaned) return []

  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)

  const chunks: string[] = []
  let current = ""

  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n\n${paragraph}` : paragraph
    if (next.length <= 500) {
      current = next
      continue
    }
    if (current) chunks.push(current)
    if (paragraph.length <= 500) {
      current = paragraph
      continue
    }
    for (let index = 0; index < paragraph.length; index += 420) {
      chunks.push(paragraph.slice(index, index + 500))
    }
    current = ""
  }

  if (current) chunks.push(current)
  return chunks.slice(0, 40)
}

export const cosineSimilarity = (left: number[], right: number[]) => {
  const length = Math.min(left.length, right.length)
  let dot = 0
  let leftNorm = 0
  let rightNorm = 0

  for (let index = 0; index < length; index += 1) {
    dot += left[index] * right[index]
    leftNorm += left[index] * left[index]
    rightNorm += right[index] * right[index]
  }

  if (!leftNorm || !rightNorm) return 0
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm))
}

const STOP_WORDS = new Set([
  "about",
  "does",
  "file",
  "files",
  "from",
  "have",
  "into",
  "please",
  "project",
  "proposal",
  "that",
  "this",
  "today",
  "what",
  "when",
  "where",
  "which",
  "will",
  "with",
  "written",
  "your",
])

const FACT_STOP_WORDS = new Set([
  ...STOP_WORDS,
  "coffee",
  "habesha",
  "include",
  "included",
  "many",
  "mention",
  "mentioned",
  "mentions",
  "simulated",
  "stays",
  "still",
])

export const keywordHit = (question: string, content: string) => {
  const words = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 5 && !STOP_WORDS.has(word))
  if (words.length === 0) return false
  const haystack = content.toLowerCase()
  return words.some((word) => haystack.includes(word))
}

export const isRelevantChunk = (score: number, keyword: boolean) =>
  score >= 0.45 || (keyword && score >= 0.4)

export const askedFactWords = (question: string) =>
  question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && !FACT_STOP_WORDS.has(word))

export const quoteContainsAskedFact = (question: string, quote: string) => {
  const words = askedFactWords(question)
  if (words.length === 0) return false
  const haystack = quote.toLowerCase()
  return words.every((word) => haystack.includes(word))
}

export const isBalanceQuestion = (question: string) =>
  /\b(outstanding|overdue|already paid|marked paid|balance due|how much .+ owe|invoice total|payment status)\b/i.test(
    question
  )

export const embedText = async (text: string) => {
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434"
  const model = process.env.OLLAMA_EMBED_MODEL || "nomic-embed-text"

  const response = await fetch(`${baseUrl}/api/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ model, input: text }),
  })

  if (!response.ok) {
    throw new Error("Local embeddings are not running.")
  }

  const payload = (await response.json()) as { embeddings?: number[][] }
  const vector = payload.embeddings?.[0]
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error("Local embeddings returned an empty vector.")
  }
  return vector
}

export const asNumberVector = (value: unknown) => {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item))
}
