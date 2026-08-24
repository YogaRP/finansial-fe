import { toast } from '#/components/ui/toast'
import type { ChatMessage } from '#/constant'
import { useAIHistory, useAsk } from '#/features/ai/hooks/useAi'
import { formatRelativeTime } from '#/lib/utils'
import { createFileRoute } from '@tanstack/react-router'
import { Bot, Send, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/_dashboardLayout/ai')({
    component: RouteComponent,
})

// Suggestion prompts shown when chat is empty
const SUGGESTIONS = [
    { label: 'Spending', text: 'How much did I spend this month?' },
    { label: 'Category', text: "What's my most used category?" },
    { label: 'Budget', text: 'Am I close to my budget limit?' },
    { label: 'Summary', text: 'Give me a summary for last month' },
]

function RouteComponent() {
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const bottomRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const { data: history, isLoading: historyLoading } = useAIHistory(30)
    const ask = useAsk()

    // Load history into local state on mount
    useEffect(() => {
        if (history && history.length > 0) {
            setMessages(history)
        }
    }, [history])

    // Scroll to bottom whenever messages change
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, ask.isPending])

    const handleSend = async (text?: string) => {
        const message = (text ?? input).trim()
        if (!message || ask.isPending) return

        // Optimistically add user message to local state immediately
        const userMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: message,
            created_at: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, userMsg])
        setInput('')

        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
        }

        ask.mutate(message, {
            onSuccess: (data) => {
                const aiMsg: ChatMessage = {
                    id: crypto.randomUUID(),
                    role: 'assistant',
                    content: data.answer,
                    created_at: data.created_at,
                }
                setMessages((prev) => [...prev, aiMsg])
            },
            onError: () => {
                toast.add({
                    type: "error",
                    description: 'Failed to get a response — please try again'
                })
                // Remove the optimistic user message on error
                setMessages((prev) => prev.filter((m) => m.id !== userMsg.id))
            },
        })
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value)
        // Auto-grow textarea
        e.target.style.height = 'auto'
        e.target.style.height = `${e.target.scrollHeight}px`
    }

    const handleClear = () => {
        setMessages([])
    }

    const isEmpty = messages.length === 0 && !historyLoading

    return (
        <div className="flex flex-col h-[calc(100vh-0px)]">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4
                      border-b border-gray-100 flex-shrink-0">
                <div>
                    <h1 className="text-[17px] font-medium text-gray-900">Ask AI</h1>
                    <p className="text-[12px] text-gray-400 mt-0.5">
                        Ask anything about your finances
                    </p>
                </div>
                {messages.length > 0 && (
                    <button
                        onClick={handleClear}
                        className="flex items-center gap-1.5 h-[30px] px-3 border border-gray-200
                       rounded-lg text-[12px] text-gray-500 hover:bg-gray-50
                       transition-colors"
                    >
                        <Trash2 className="w-3 h-3" />
                        Clear chat
                    </button>
                )}
            </div>

            {/* Chat area */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

                {/* Suggestion cards — show only when chat is empty */}
                {isEmpty && (
                    <div className="space-y-4">
                        <div className="flex flex-col items-center justify-center py-8">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center
                              justify-center mb-3">
                                <Bot className="w-6 h-6 text-blue-600" />
                            </div>
                            <p className="text-[14px] font-medium text-gray-900 mb-1">
                                Your finance assistant
                            </p>
                            <p className="text-[13px] text-gray-400 text-center max-w-xs">
                                Ask about your spending, budgets, or categories.
                                All answers are based on your actual data.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {SUGGESTIONS.map(({ label, text }) => (
                                <button
                                    key={text}
                                    onClick={() => handleSend(text)}
                                    className="bg-white border border-gray-100 rounded-xl p-3.5
                             text-left hover:bg-gray-50 hover:border-gray-200
                             transition-colors"
                                >
                                    <p className="text-[11px] text-gray-400 mb-1">{label}</p>
                                    <p className="text-[13px] font-medium text-gray-800">{text}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Loading skeleton for history */}
                {historyLoading && (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                                    <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Messages */}
                {messages.map((msg) => (
                    <ChatBubble key={msg.id} message={msg} />
                ))}

                {/* Typing indicator while waiting for AI */}
                {ask.isPending && (
                    <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center
                            justify-center flex-shrink-0">
                            <Bot className="w-3.5 h-3.5 text-blue-600" />
                        </div>
                        <div className="bg-white border border-gray-100 rounded-xl px-4 py-3">
                            <div className="flex items-center gap-1">
                                {[0, 150, 300].map((delay) => (
                                    <div
                                        key={delay}
                                        className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                                        style={{ animationDelay: `${delay}ms` }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Scroll anchor */}
                <div ref={bottomRef} />
            </div>

            {/* Input area */}
            <div className="px-6 pb-5 pt-3 border-t border-gray-100 flex-shrink-0">
                <div className={`flex items-end gap-2.5 bg-white border rounded-2xl
                         px-4 py-3 transition-all ${ask.isPending
                        ? 'border-gray-100'
                        : 'border-gray-200 focus-within:border-blue-500 focus-within:ring-[3px] focus-within:ring-blue-500/10'
                    }`}>
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleTextareaInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask about your spending, budgets, or categories..."
                        rows={1}
                        disabled={ask.isPending}
                        className="flex-1 resize-none border-none outline-none text-[13px]
                       text-gray-900 placeholder:text-gray-400 leading-relaxed
                       bg-transparent disabled:opacity-50 max-h-[120px]"
                        style={{ height: 'auto' }}
                    />
                    <button
                        onClick={() => handleSend()}
                        disabled={!input.trim() || ask.isPending}
                        className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-700
                       disabled:bg-gray-100 disabled:text-gray-400
                       text-white flex items-center justify-center
                       transition-colors flex-shrink-0"
                        aria-label="Send message"
                    >
                        <Send className="w-3.5 h-3.5" />
                    </button>
                </div>
                <p className="text-[11px] text-gray-400 text-center mt-2">
                    Press Enter to send · Shift+Enter for new line
                </p>
            </div>
        </div>
    )
}


function ChatBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'user'

    return (
        <div className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>

            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center
                       text-[11px] font-medium flex-shrink-0 ${isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-600'
                }`}>
                {isUser ? 'YR' : <Bot className="w-3.5 h-3.5" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed ${isUser
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-white border border-gray-100 text-gray-900 rounded-tl-sm'
                    }`}>
                    {/* Render line breaks from AI responses */}
                    {message.content.split('\n').map((line, i) => (
                        <span key={i}>
                            {line}
                            {i < message.content.split('\n').length - 1 && <br />}
                        </span>
                    ))}
                </div>
                <span className="text-[11px] text-gray-400 px-1">
                    {formatRelativeTime(message.created_at)}
                </span>
            </div>
        </div>
    )
}