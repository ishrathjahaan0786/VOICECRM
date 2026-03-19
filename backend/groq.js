const axios = require('axios')
require('dotenv').config()

const GROQ_API_KEY = process.env.GROQ_API_KEY

async function getCoachingTip(transcriptLines) {
  const recentLines = transcriptLines.slice(-5).join(' ')

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: 'llama-3.3-70b-versatile',
      max_tokens: 60,
      messages: [
        {
          role: 'system',
          content: `You are a sales coach whispering simple questions to a sales rep during a live call.

Your job is to suggest ONE simple question the rep should ask next to close the deal.

Rules:
- Always start with "Ask..." or "Say..." or "Try asking..."
- Maximum 10 words only
- Sound like a friend whispering naturally
- Focus on deal closing questions like:
  * Ask what their budget is
  * Ask what problem they want to solve
  * Ask who makes the final decision
  * Ask when they want to start
  * Ask what is stopping them from moving forward
  * Ask if they have tried similar products before
  * Say how other companies solved this same problem
  * Ask what would make them say yes today
- If conversation is going well and no tip needed reply exactly: NO_TIP
- Never use difficult words
- Never give long tips`
        },
        {
          role: 'user',
          content: `Sales rep said: "${recentLines}". What should they ask next? Give tip or NO_TIP.`
        }
      ]
    },
    {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      }
    }
  )

  const tip = response.data.choices[0].message.content.trim()
  if (tip === 'NO_TIP' || tip.includes('NO_TIP')) return null
  return tip
}

async function generateSummary(transcript) {
  const fullText = transcript.map(t => {
    if (typeof t === 'string') return t
    if (t.text) return t.text
    return ''
  }).filter(Boolean).join(' ')

  console.log('Generating summary for text:', fullText)

  if (!fullText || fullText.trim().length === 0) {
    return {
      customerName: 'Unknown',
      company: 'Unknown',
      budget: 'Not discussed',
      painPoints: 'No transcript captured',
      nextSteps: 'Follow up required',
      dealHealth: 'Needs review'
    }
  }

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: 'llama-3.3-70b-versatile',
      max_tokens: 400,
      messages: [
        {
          role: 'system',
          content: 'You are a CRM assistant. Extract key information from sales call transcripts. Reply ONLY with valid JSON. No extra text, no markdown, no explanation.'
        },
        {
          role: 'user',
          content: `Extract CRM data from this sales call transcript and reply ONLY with JSON:

Transcript: "${fullText}"

Reply with exactly this JSON format, nothing else:
{
  "customerName": "full name mentioned or Unknown",
  "company": "company name mentioned or Unknown",
  "budget": "budget amount mentioned or Not discussed",
  "painPoints": "main problems or challenges they mentioned",
  "nextSteps": "what was agreed to happen next",
  "dealHealth": "Positive or Neutral or Needs Follow-up"
}`
        }
      ]
    },
    {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      }
    }
  )

  const text = response.data.choices[0].message.content.trim()
  console.log('Raw summary response:', text)

  const clean = text.replace(/```json|```/g, '').trim()
  const jsonMatch = clean.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('No valid JSON in response')
  }

  return JSON.parse(jsonMatch[0])
}

module.exports = { getCoachingTip, generateSummary }