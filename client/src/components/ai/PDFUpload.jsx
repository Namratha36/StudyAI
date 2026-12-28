
import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function PDFUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedNote, setUploadedNote] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setMessage("");
      setUploadedNote(null);

      const response = await fetch(
        `${API_URL}/api/ai/notes/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed.");
      }

      setUploadedNote(result.data);
      setMessage(result.message);
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-700 bg-gray-900 p-6">
      <h2 className="mb-2 text-xl font-semibold text-white">
        Upload Study PDF
      </h2>

      <p className="mb-5 text-sm text-gray-400">
        Upload your study materials to StudyAI.
        Maximum file size: 10 MB.
      </p>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => setFile(e.target.files[0] || null)}
          className="mb-4 block w-full text-sm text-gray-300"
        />

        {file && (
          <p className="mb-3 text-sm text-gray-400">
            Selected: {file.name}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-gray-700 px-5 py-2 text-white hover:bg-gray-600 disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload PDF"}
        </button>
      </form>

      {message && (
        <p className="mt-4 text-sm text-gray-200">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {uploadedNote && (
        <div className="mt-4 rounded-lg bg-gray-800 p-4 text-sm text-gray-200">
          <p className="font-semibold">
            PDF uploaded successfully!
          </p>
          <p>Title: {uploadedNote.title}</p>
          <p>Chunks: {uploadedNote.totalChunks}</p>
          <p>Status: {uploadedNote.status}</p>
        </div>
      )}
    </div>
  );
}

export default PDFUpload;
