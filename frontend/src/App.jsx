import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(
    () => localStorage.getItem("session_id") !== null,
  );
  const [error, setError] = useState("");

  // when page loads, bring back the current chat
  useEffect(() => {
    const sessionId = localStorage.getItem("session_id");
    if (!sessionId) return;

    async function loadHistory() {
      try {
        const res = await fetch(`${API}/sessions/${sessionId}/messages`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.history);
        } else if (res.status === 404) {
          localStorage.removeItem("session_id");
        } else {
          setError("Could not load the chat. Refresh to try again.");
        }
      } catch {
        setError("Cannot reach the server. Check that the backend is running.");
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  // send question to POST /chat
  function postQuestion(text, sessionId) {
    return fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text, session_id: sessionId }),
    });
  }

  // when user clicks send
  async function sendQuestion(e) {
    e.preventDefault();
    const text = question.trim();
    if (!text || loading) return;

    setLoading(true);
    setError("");

    try {
      let res = await postQuestion(text, localStorage.getItem("session_id"));

      // server restarted and forgot the session, so start a new chat
      if (res.status === 404) {
        localStorage.removeItem("session_id");
        setMessages([]);
        res = await postQuestion(text, null);
      }

      if (!res.ok) {
        setError("Could not get an answer. Please try again.");
        return;
      }

      const data = await res.json();
      localStorage.setItem("session_id", data.session_id);
      setMessages((old) => [
        ...old,
        { type: "human", content: text },
        { type: "ai", content: data.answer },
      ]);
      setQuestion("");
    } catch {
      setError("Cannot reach the server. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  // when user clicks delete chat
  async function deleteChat() {
    const sessionId = localStorage.getItem("session_id");
    if (!sessionId) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API}/delete/${sessionId}`, {
        method: "DELETE",
      });

      // 404 means it is already gone
      if (res.ok || res.status === 404) {
        localStorage.removeItem("session_id");
        setMessages([]);
      } else {
        setError("Could not delete the chat. Please try again.");
      }
    } catch {
      setError("Cannot reach the server. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold">HogwartsGPT</h1>

      <button
        className="border px-3 py-1 my-2"
        onClick={deleteChat}
        disabled={loading}
      >
        Delete chat
      </button>

      <div className="border p-3 h-96 overflow-y-auto">
        {messages.map((m, i) => (
          <p key={i} className="mb-3 whitespace-pre-wrap">
            <b>{m.type === "human" ? "You" : "Bot"}: </b>
            {m.content}
          </p>
        ))}
        {loading && <p>Loading...</p>}
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <form className="flex gap-2 mt-2" onSubmit={sendQuestion}>
        <input
          className="border flex-1 px-2 py-1"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          placeholder="Ask about Harry Potter"
        />
        <button className="border px-3 py-1" disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}
