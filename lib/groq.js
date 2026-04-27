import Groq from "groq-sdk"

let groqClient
export const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile"

if (!groqClient) {
  groqClient = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  })
}

export default groqClient
