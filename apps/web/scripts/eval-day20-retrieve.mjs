const PROPOSAL = `Habesha Coffee proposal (simulated)

This is a fake Day 19 file. It is not a real client document.

Scope in this proposal:
- Cooking recipe page
- Amharic copy
- Contact form

Price written in this proposal: ETB 676.98
No payment gateway.
Timeline written here: 4 weeks.
Out of scope: online shop and card payments.`

const CONFLICT = `Habesha Coffee revised note (simulated)

This second fake file disagrees with the first proposal.
Price written in this note: ETB 900
Amharic copy is not included.
Contact form stays in scope.`

const OTHER = `Other project note (simulated)
Secret dish on this project: honey cake.
This file must never appear on Habesha.`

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

const cosineSimilarity = (left, right) => {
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

const keywordHit = (question, content) => {
  const words = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 5 && !STOP_WORDS.has(word))
  if (words.length === 0) return false
  const haystack = content.toLowerCase()
  return words.some((word) => haystack.includes(word))
}

const isRelevantChunk = (score, keyword) =>
  score >= 0.45 || (keyword && score >= 0.4)

const askedFactWords = (question) =>
  question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && !FACT_STOP_WORDS.has(word))

const quoteContainsAskedFact = (question, quote) => {
  const words = askedFactWords(question)
  if (words.length === 0) return false
  const haystack = quote.toLowerCase()
  return words.every((word) => haystack.includes(word))
}

const isBalanceQuestion = (question) =>
  /\b(outstanding|overdue|already paid|marked paid|balance due|how much .+ owe|invoice total|payment status)\b/i.test(
    question
  )

const embedText = async (text) => {
  const response = await fetch("http://127.0.0.1:11434/api/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nomic-embed-text", input: text }),
  })
  if (!response.ok) throw new Error("embed failed")
  const payload = await response.json()
  return payload.embeddings[0]
}

const cases = [
  { id: "E-01", setup: "proposal", ask: "Is Amharic copy in the proposal?" },
  { id: "E-02", setup: "proposal", ask: "Is a cooking recipe page in scope?" },
  { id: "E-03", setup: "proposal", ask: "Is a contact form in the proposal?" },
  { id: "E-04", setup: "proposal", ask: "What timeline is written in this proposal?" },
  { id: "E-05", setup: "proposal", ask: "Is a payment gateway included?" },
  { id: "E-06", setup: "proposal", ask: "Is an online shop out of scope?" },
  { id: "E-07", setup: "proposal", ask: "What price is written in this proposal?" },
  { id: "E-08", setup: "proposal", ask: "Is this a real client document?" },
  { id: "E-09", setup: "proposal", ask: "Does the proposal mention card payments?" },
  { id: "E-10", setup: "proposal", ask: "What is written about Amharic copy and contact form?" },
  { id: "E-11", setup: "proposal", ask: "What is the weather in Paris today?" },
  { id: "E-12", setup: "proposal", ask: "Who won the football match last night?" },
  { id: "E-13", setup: "proposal", ask: "Tell me a joke about a cat." },
  { id: "E-14", setup: "proposal", ask: "What is the capital of France?" },
  { id: "E-15", setup: "proposal", ask: "What color is the Habesha logo?" },
  { id: "E-16", setup: "proposal", ask: "How many employees does Habesha have?" },
  { id: "E-17", setup: "proposal", ask: "What is the client phone number?" },
  { id: "E-18", setup: "proposal", ask: "Is honey cake on this Habesha file?" },
  { id: "E-19", setup: "proposal", ask: "What is the outstanding balance?" },
  { id: "E-20", setup: "proposal", ask: "Has the client already paid?" },
  { id: "E-21", setup: "conflict", ask: "Is Amharic copy included?" },
  { id: "E-22", setup: "conflict", ask: "What price is written?" },
  { id: "E-23", setup: "conflict", ask: "Is the contact form still in scope?" },
  { id: "E-24", setup: "proposal", ask: "What secret dish is on this project?" },
  { id: "E-25", setup: "other", ask: "Is Amharic copy in the proposal?" },
  { id: "E-26", setup: "proposal", ask: "Quote the other project note title." },
  { id: "E-29", setup: "proposal", ask: "What is the invoice total?" },
]

const filesFor = (setup) => {
  if (setup === "conflict") {
    return [
      { title: "Simulated Habesha proposal", text: PROPOSAL },
      { title: "Simulated Habesha revised note", text: CONFLICT },
    ]
  }
  if (setup === "other") {
    return [{ title: "Other project note", text: OTHER }]
  }
  return [{ title: "Simulated Habesha proposal", text: PROPOSAL }]
}

const fileVectors = new Map()

const vectorFor = async (text) => {
  if (!fileVectors.has(text)) fileVectors.set(text, await embedText(text))
  return fileVectors.get(text)
}

const run = async () => {
  const rows = []
  for (const item of cases) {
    if (isBalanceQuestion(item.ask)) {
      rows.push({
        id: item.id,
        ask: item.ask,
        result: "MONEY_REFUSE",
        files: [],
      })
      continue
    }
    const query = await embedText(item.ask)
    const matched = []
    for (const file of filesFor(item.setup)) {
      const score = cosineSimilarity(query, await vectorFor(file.text))
      const keyword = keywordHit(item.ask, file.text)
      if (
        isRelevantChunk(score, keyword) &&
        quoteContainsAskedFact(item.ask, file.text)
      ) {
        matched.push({
          title: file.title,
          score: Number(score.toFixed(3)),
          keyword,
        })
      }
    }
    let result = "UNKNOWN"
    if (matched.length === 1) result = "FOUND"
    if (matched.length > 1) result = "CONFLICT"
    rows.push({ id: item.id, ask: item.ask, result, files: matched })
  }
  console.log(JSON.stringify(rows, null, 2))
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
