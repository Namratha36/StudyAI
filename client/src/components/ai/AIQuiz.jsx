import { useState } from "react";
import { quizSchema } from "../../schemas/aiSchemas";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AIQuiz() {
    const [topic, setTopic] = useState("");
    const [numberOfQuestions, setNumberOfQuestions] = useState(5);
    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const generateQuiz = async (event) => {
        event.preventDefault();

        if (!topic.trim() || loading) return;

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in to generate a quiz.");
            return;
        }

        setLoading(true);
        setError("");
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);

        try {
            const response = fetch(`${API_URL}/api/ai/notes/upload`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    topic: topic.trim(),
                    numberOfQuestions,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Quiz generation failed.");
            }

            // Validate structured AI output before displaying it.
            const validatedQuiz = quizSchema.parse(data.data);

            if (validatedQuiz.questions.length !== numberOfQuestions) {
                throw new Error("The generated quiz has an incorrect question count.");
            }

            setQuiz(validatedQuiz);
        } catch (err) {
            setError(
                err.name === "ZodError"
                    ? "The AI returned an invalid quiz. Please try again."
                    : err.message || "Unable to generate quiz."
            );
        } finally {
            setLoading(false);
        }
    };

    const submitQuiz = () => {
        if (!quiz) return;

        setSubmitted(true);
    };

    const score = quiz
        ? quiz.questions.filter(
              (question, index) =>
                  answers[index] === question.correctAnswer
          ).length
        : 0;

    const resetQuiz = () => {
        setQuiz(null);
        setAnswers({});
        setSubmitted(false);
        setError("");
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-xl font-semibold text-gray-800">
                AI Quiz Generator
            </h2>

            <p className="mb-5 text-sm text-gray-500">
                Generate practice questions for any study topic.
            </p>

            <form onSubmit={generateQuiz} className="mb-6 space-y-4">
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Enter topic
                    </label>

                    <input
                        value={topic}
                        onChange={(event) => setTopic(event.target.value)}
                        placeholder="Example: JavaScript fundamentals"
                        maxLength={200}
                        disabled={loading}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-600"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Number of questions
                    </label>

                    <select
                        value={numberOfQuestions}
                        onChange={(event) =>
                            setNumberOfQuestions(Number(event.target.value))
                        }
                        disabled={loading}
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    >
                        {[3, 5, 7, 10].map((number) => (
                            <option key={number} value={number}>
                                {number} questions
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading || !topic.trim()}
                    className="rounded-lg bg-gray-800 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                >
                    {loading ? "Generating quiz..." : "Generate Quiz"}
                </button>
            </form>

            {error && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </p>
            )}

            {quiz && (
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-gray-800">
                            Quiz: {quiz.topic}
                        </h3>

                        {submitted && (
                            <span className="text-sm font-semibold text-gray-700">
                                Score: {score}/{quiz.questions.length}
                            </span>
                        )}
                    </div>

                    {quiz.questions.map((question, index) => (
                        <div
                            key={index}
                            className="rounded-lg border border-gray-200 p-4"
                        >
                            <p className="mb-3 font-medium text-gray-800">
                                {index + 1}. {question.question}
                            </p>

                            <div className="space-y-2">
                                {Object.entries(question.options).map(
                                    ([key, value]) => {
                                        const selected = answers[index] === key;
                                        const correct =
                                            question.correctAnswer === key;

                                        let optionStyle =
                                            "border-gray-200 hover:bg-gray-50";

                                        if (submitted && correct) {
                                            optionStyle =
                                                "border-green-500 bg-green-50";
                                        } else if (
                                            submitted &&
                                            selected &&
                                            !correct
                                        ) {
                                            optionStyle =
                                                "border-red-500 bg-red-50";
                                        } else if (selected) {
                                            optionStyle =
                                                "border-gray-800 bg-gray-100";
                                        }

                                        return (
                                            <button
                                                type="button"
                                                key={key}
                                                disabled={submitted}
                                                onClick={() =>
                                                    setAnswers((previous) => ({
                                                        ...previous,
                                                        [index]: key,
                                                    }))
                                                }
                                                className={`w-full rounded-lg border p-3 text-left text-sm text-gray-700 ${optionStyle}`}
                                            >
                                                <span className="mr-2 font-semibold">
                                                    {key}.
                                                </span>
                                                {value}
                                            </button>
                                        );
                                    }
                                )}
                            </div>

                            {submitted && (
                                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                                    <p className="font-semibold">
                                        Correct answer: {question.correctAnswer}
                                    </p>
                                    <p className="mt-1">{question.explanation}</p>
                                </div>
                            )}
                        </div>
                    ))}

                    {!submitted ? (
                        <button
                            type="button"
                            onClick={submitQuiz}
                            disabled={
                                Object.keys(answers).length !==
                                quiz.questions.length
                            }
                            className="rounded-lg bg-gray-800 px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
                        >
                            Submit Answers
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={resetQuiz}
                            className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Generate Another Quiz
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

export default AIQuiz;