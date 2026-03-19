const axios = require('axios')
require('dotenv').config()

const MURF_API_KEY = process.env.MURF_API_KEY

async function speakWithFalcon(text) {
  try {
    const response = await axios.post(
      'https://api.murf.ai/v1/speech/generate',
      {
        text: text,
        voiceId: 'en-US-natalie',
        modelVersion: 'GEN2',
        format: 'MP3',
        sampleRate: 24000,
      },
      {
        headers: {
          'api-key': MURF_API_KEY,
          'Content-Type': 'application/json',
        }
      }
    )

    console.log('Murf Falcon success!')
    const audioUrl = response.data.audioFile

    const audioResponse = await axios.get(audioUrl, {
      responseType: 'arraybuffer'
    })

    const base64Audio = Buffer.from(audioResponse.data).toString('base64')
    console.log('Audio converted to base64 successfully')
    return base64Audio

  } catch (err) {
    console.error('Falcon error:', err.response?.data || err.message)
    return null
  }
}

module.exports = { speakWithFalcon }