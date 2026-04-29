/**
 * useChat hook — manages chat state, history, and API calls.
 */

import { useState, useCallback, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { sendChatMessage } from '../utils/api'

const MAX_HISTORY = 10

export function useChat() {
  const [messages, setMessages]   = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]         = useState(null)
  const [language, setLanguage]   = useState('en')
  const sessionId                 = useRef(uuidv4())

  /**
   * Build the conversation history array from current messages
   * (last MAX_HISTORY pairs only, in the format the API expects).
   */
  const buildHistory = useCallback((msgs) => {
    return msgs
      .slice(-MAX_HISTORY * 2)
      .map((m) => ({ role: m.role, content: m.content }))
  }, [])

  /**
   * Send a user message and append the AI response.
   */
  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return
    setError(null)

    const userMsg = {
      id:        uuidv4(),
      role:      'user',
      content:   text.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    try {
      const updatedMsgs = [...messages, userMsg]
      const data = await sendChatMessage({
        sessionId: sessionId.current,
        message:   text.trim(),
        history:   buildHistory(updatedMsgs),
        language,
      })

      const assistantMsg = {
        id:         uuidv4(),
        role:       'assistant',
        content:    data.answer,
        timestamp:  new Date(data.timestamp),
        confidence: data.confidence,
        escalated:  data.escalated,
        sources:    data.sources || [],
      }

      setMessages((prev) => [...prev, assistantMsg])
    } catch (err) {
      setError(err.message)
      // Append error message as assistant bubble
      setMessages((prev) => [
        ...prev,
        {
          id:        uuidv4(),
          role:      'assistant',
          content:   'Sorry, something went wrong. Please try again.',
          timestamp: new Date(),
          isError:   true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [messages, isLoading, language, buildHistory])

  /**
   * Reset the conversation.
   */
  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
    sessionId.current = uuidv4()
  }, [])

  return {
    messages,
    isLoading,
    error,
    language,
    setLanguage,
    sendMessage,
    clearChat,
    sessionId: sessionId.current,
  }
}
