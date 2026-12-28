
import AIChat from "../components/ai/AIChat";
import AIQuiz from "../components/ai/AIQuiz";
import PDFUpload from "../components/ai/PDFUpload";

function AI() {
  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            StudyAI Assistant
          </h1>
          <p className="mt-2 text-gray-600">
            Upload study materials, ask questions, and practice with AI-generated quizzes.
          </p>
        </div>

        <div className="space-y-8">
          <PDFUpload />

          <AIChat />

          <AIQuiz />
        </div>

      </div>
    </div>
  );
}

export default AI;
