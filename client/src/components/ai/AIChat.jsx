
import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function AIChat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async (event) => {
    event.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in to use the AI assistant.");
      return;
    }

    setError("");
    setQuestion("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      { role: "user", content: userQuestion },
      { role: "assistant", content: "Thinking..." },
    ]);

    try {
      const response = await fetch(`${API_URL}/api/ai/agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userQuestion,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to get an AI response."
        );
      }

      const answer =
        data.data?.reply || "No answer was returned.";

      setMessages((previous) => {
        const updated = [...previous];

        updated[updated.length - 1] = {
          role: "assistant",
          content: answer,
          toolCalls: data.data?.toolCalls || [],
        };

        return updated;
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");

      setMessages((previous) => {
        const updated = [...previous];

        if (updated[updated.length - 1]?.content === "Thinking...") {
          updated.pop();
        }

        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-xl font-semibold text-gray-800">
        AI Study Assistant
      </h2>

      <p className="mb-4 text-sm text-gray-500">
        Ask questions, create study tasks, update task status, and check your progress.
      </p>

      <div className="mb-4 flex min-h-80 flex-col gap-3 overflow-y-auto rounded-lg bg-gray-50 p-4">
        {messages.length === 0 && (
          <p className="m-auto text-center text-gray-400">
            Try: "Add a task to study closures."
          </p>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-[85%] whitespace-pre-wrap rounded-lg p-3 text-sm ${
              message.role === "user"
                ? "ml-auto bg-gray-800 text-white"
                : "mr-auto border border-gray-200 bg-white text-gray-800"
            }`}
          >
            <p className="mb-1 text-xs font-semibold opacity-70">
              {message.role === "user" ? "You" : "StudyAI"}
            </p>

            {message.content}

            {message.toolCalls?.length > 0 && (
              <div className="mt-3 border-t border-gray-200 pt-2">
                <p className="mb-1 text-xs font-semibold text-gray-500">
                  Actions performed
                </p>

                {message.toolCalls.map((tool, toolIndex) => (
                  <p key={toolIndex} className="text-xs text-gray-500">
                    {tool.name}: {tool.success ? "Successful" : "Failed"}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask StudyAI to manage your study tasks..."
          maxLength={2000}
          disabled={loading}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-600"
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-lg bg-gray-800 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}

export default AIChat;
