import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MarkdownComponents = {
  p: ({node, ...props}) => <p className="mb-3 leading-relaxed" {...props} />,
  strong: ({node, ...props}) => <strong className="font-bold text-gray-900" {...props} />,
  ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
  ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
  li: ({node, ...props}) => <li className="text-gray-700" {...props} />,
  table: ({node, ...props}) => (
    <div className="overflow-x-auto my-4 rounded-lg border border-gray-200">
      <table className="min-w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: ({node, ...props}) => (
    <th className="border-b border-gray-200 bg-gray-50 px-4 py-3 font-bold text-left text-gray-800" {...props} />
  ),
  td: ({node, ...props}) => (
    <td className="border-b border-gray-100 px-4 py-3 text-gray-700" {...props} />
  ),
};

const suggestedQuestions = [
  "What is my net profit?",
  "Which items are out of stock?",
  "What is my return rate?",
  "Compare revenue this week vs last week"
];

export default function ChatPage() {
  const [question, setQuestion] = useState('')
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // SİDEBAR'DA GÖRÜNECEK KULLANICI ADI (localStorage'dan alınıyor)
  const currentUsername = localStorage.getItem('username') || 'User';

  // CHAT geçmişini localStorage'dan alıyoruz veya yeni bir chat başlatıyoruz
  useEffect(() => {
    const savedSessions = localStorage.getItem('marketpulse_sessions');
    const token = localStorage.getItem('token'); // <-- Достаем токен

    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      setActiveSessionId(parsed[0]?.id);
    } else {
      fetch('http://localhost:8080/api/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          let initialSession;
          if (data && data.length > 0) {
            const msgs = data.map(msg => ({ role: msg.role === 'user' ? 'user' : 'ai', text: msg.content }));
            initialSession = { id: Date.now().toString(), title: "Previous Chat History", messages: msgs };
          } else {
            initialSession = { id: Date.now().toString(), title: "New Chat", messages: [] };
          }
          setSessions([initialSession]);
          setActiveSessionId(initialSession.id);
          localStorage.setItem('marketpulse_sessions', JSON.stringify([initialSession]));
        })
        .catch(() => {
          const defaultSession = { id: Date.now().toString(), title: "New Chat", messages: [] };
          setSessions([defaultSession]);
          setActiveSessionId(defaultSession.id);
          localStorage.setItem('marketpulse_sessions', JSON.stringify([defaultSession]));
        });
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [sessions, activeSessionId, loading])

  const activeSession = sessions.find(s => s.id === activeSessionId) || { messages: [] };

  // YENİ CHAT BAŞLATMAK İÇİN
  const startNewChat = () => {
    const newSession = { id: Date.now().toString(), title: "New Chat", messages: [] };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    setActiveSessionId(newSession.id);
    localStorage.setItem('marketpulse_sessions', JSON.stringify(updated));
  }

  // DEĞİŞİK CHAT SEÇMEK İÇİN
  const switchChat = (id) => {
    setActiveSessionId(id);
  }

  const askAI = async (overrideQuestion = null) => {
    const q = overrideQuestion || question;
    if (!q.trim() || loading) return;

    const token = localStorage.getItem('token');

    let updatedSessions = sessions.map(s => {
      if (s.id === activeSessionId) {
        const newTitle = s.title === "New Chat" ? (q.length > 25 ? q.substring(0, 25) + "..." : q) : s.title;
        return { ...s, title: newTitle, messages: [...s.messages, { role: 'user', text: q }] };
      }
      return s;
    });

    setSessions(updatedSessions);
    setLoading(true)
    setQuestion('')
    localStorage.setItem('marketpulse_sessions', JSON.stringify(updatedSessions));

    try {
      const response = await fetch('http://localhost:8080/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ question: q })
      })
      const textData = await response.text();
      let data;
      try {
        data = JSON.parse(textData);
      } catch (e) {
        throw new Error(textData);
      }

      updatedSessions = updatedSessions.map(s => {
        if (s.id === activeSessionId) {
          return { ...s, messages: [...s.messages, { role: 'ai', text: data.answer }] };
        }
        return s;
      });
      setSessions(updatedSessions);
      localStorage.setItem('marketpulse_sessions', JSON.stringify(updatedSessions));

    } catch (error) {
      updatedSessions = updatedSessions.map(s => {
        if (s.id === activeSessionId) {
          return { ...s, messages: [...s.messages, { role: 'ai', text: 'Ошибка: ' + error.message }] };
        }
        return s;
      });
      setSessions(updatedSessions);
      localStorage.setItem('marketpulse_sessions', JSON.stringify(updatedSessions));
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6 flex justify-center items-center">

      <div className="w-full max-w-7xl h-[90vh] bg-white rounded-2xl shadow-xl border border-gray-200 flex overflow-hidden">

        <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col hidden md:flex">

          <div className="p-4">
            <button
              onClick={startNewChat}
              className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition font-medium shadow-sm"
            >
              <span>+</span> New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-4 px-2">Recent</p>
            {sessions.map(session => (
              <button
                key={session.id}
                onClick={() => switchChat(session.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition truncate ${
                  activeSessionId === session.id
                    ? 'bg-blue-100 text-blue-800 font-semibold'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                {session.title}
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold uppercase">
                {currentUsername.substring(0, 2)}
              </div>
              <div className="text-sm truncate">
                <p className="font-semibold text-gray-800 truncate">{currentUsername}</p>
                <p className="text-xs text-gray-500">Pro Plan</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col relative bg-white">

          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-4 flex items-center gap-3 shadow-md z-10">
            <div className="h-10 w-10 rounded-full bg-white p-1">
              <img src="/logo-icon.png" alt="AI" className="h-full w-full object-cover rounded-full" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">MarketPulse AI</h1>
              <p className="text-xs text-blue-200 font-medium flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-green-400 inline-block animate-pulse"></span> Online
              </p>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-8 bg-gray-50/50">

            {activeSession.messages.length === 0 && (
              <div className="text-gray-500 text-center mt-20 flex flex-col items-center">
                <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center text-4xl mb-4 shadow-sm">
                  ✨
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">How can I help you today?</h2>
                <p className="text-sm mb-8">I am your AI business analyst.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {suggestedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => askAI(q)}
                      className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:shadow-md transition text-left text-sm font-medium text-gray-700 flex items-start gap-3"
                    >
                      <span className="text-blue-500">💡</span> {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSession.messages.map((msg, idx) => (
              <div key={idx} className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>

                <div className={`h-8 w-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-gray-800 text-white' : 'bg-white border border-gray-200'}`}>
                  {msg.role === 'user' ? (
                    <span className="text-xs font-bold">U</span>
                  ) : (
                    <img src="/logo-icon.png" alt="AI" className="h-6 w-6 object-contain" />
                  )}
                </div>

                <div className={`max-w-[75%] p-4 rounded-2xl shadow-sm text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'}`}>
                  {msg.role === 'ai' ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}

            <div ref={messagesEndRef} />

            {loading && (
              <div className="flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm">
                  <img src="/logo-icon.png" alt="AI" className="h-6 w-6 object-contain" />
                </div>
                <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-1 items-center h-12">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            <div className="max-w-4xl mx-auto relative flex gap-2">
              <input
                type="text"
                className="flex-1 border border-gray-300 p-4 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50 text-gray-800 shadow-sm"
                placeholder="Message MarketPulse AI..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && askAI()}
              />
              <button
                onClick={() => askAI()}
                disabled={loading || !question.trim()}
                className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white w-10 h-10 rounded-lg flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                </svg>
              </button>
            </div>
            <p className="text-center text-xs text-gray-400 mt-2">MarketPulse AI can make mistakes. Consider verifying important information.</p>
          </div>

        </div>
      </div>
    </div>
  )
}
