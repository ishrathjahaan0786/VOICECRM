const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
require('dotenv').config()

const { getCoachingTip, generateSummary } = require('./groq')
const { speakWithFalcon } = require('./falcon')

const app = express()
app.use(cors())
app.use(express.json())

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] }
})

let fullTranscript = []

io.on('connection', (socket) => {
  console.log('Client connected!')
  fullTranscript = []

  socket.on('transcript_update', async ({ text }) => {
    fullTranscript.push(text)
    console.log('Heard:', text)
    try {
      const tip = await getCoachingTip(fullTranscript)
     if (tip) {
  console.log('Tip generated:', tip)
  const base64Audio = await speakWithFalcon(tip)
  socket.emit('coaching_tip', { tip, base64Audio })
}
    } catch (err) {
      console.error('Error:', err.message)
    }
  })

 socket.on('end_call', async ({ transcript }) => {
    console.log('Call ended. Transcript received:', transcript)
    console.log('Full transcript for summary:', fullTranscript)
    try {
      const summaryData = transcript.length > 0 ? transcript : fullTranscript
      const summary = await generateSummary(summaryData)
      socket.emit('call_summary', summary)
    } catch (err) {
      console.error('Summary error:', err.message)
      socket.emit('call_summary', {
        customerName: 'Unknown',
        company: 'Unknown',
        budget: 'Not discussed',
        painPoints: 'Not captured',
        nextSteps: 'Follow up required',
        dealHealth: 'Needs review'
      })
    }
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected')
  })
})

server.listen(3001, () => {
  console.log('VoiceCRM backend running on port 3001')
})