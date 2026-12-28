
const Note = require("../models/Note");
const { generateEmbedding } = require("./aiService");
const { generateAIResponse } = require("./aiService");

// Calculate cosine similarity between two vectors
function cosineSimilarity(vectorA, vectorB) {
    if (
        !Array.isArray(vectorA) ||
        !Array.isArray(vectorB) ||
        vectorA.length === 0 ||
        vectorA.length !== vectorB.length
    ) {
        return 0;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] ** 2;
        magnitudeB += vectorB[i] ** 2;
    }

    const denominator =
        Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

    return denominator === 0 ? 0 : dotProduct / denominator;
}

// Find the most relevant PDF chunks for a question
async function searchRelevantChunks(
    question,
    userId,
    limit = 5
) {
    if (!question || !question.trim()) {
        throw new Error("Question is required.");
    }

    // Generate embedding for the student's question
    const questionEmbedding = await generateEmbedding(
        question,
        "RETRIEVAL_QUERY"
    );

    // Only retrieve this student's completed notes
    const notes = await Note.find({
        userId,
        status: "completed",
        "chunks.embedding.0": { $exists: true },
    }).select("title chunks");

    // Compare question embedding with every stored chunk
    const results = [];

    for (const note of notes) {
        for (const chunk of note.chunks) {
            if (!chunk.embedding || chunk.embedding.length === 0) {
                continue;
            }

            const score = cosineSimilarity(
                questionEmbedding,
                chunk.embedding
            );

            results.push({
                noteId: note._id,
                title: note.title,
                chunkIndex: chunk.chunkIndex,
                text: chunk.text,
                score,
            });
        }
    }

    // Sort by similarity and return the best matches
    return results
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
}

// Answer student questions using uploaded PDF content
async function askWithRAG(question, userId) {
    if (!question || typeof question !== "string" || !question.trim()) {
        throw new Error("Please provide a valid question.");
    }

    // Retrieve relevant PDF chunks
    const relevantChunks = await searchRelevantChunks(
        question.trim(),
        userId,
        5
    );

    if (relevantChunks.length === 0) {
        return {
            answer: "I couldn't find relevant information in your uploaded notes. Please upload a PDF containing this topic.",
            sources: [],
        };
    }

    // Prepare context from retrieved chunks
    const context = relevantChunks
        .map((chunk, index) => `
            Source ${index + 1}: ${chunk.title}
            Content: ${chunk.text}
        `)
        .join("\n\n");

    // Ask Gemini using retrieved PDF content
    const prompt = `
        You are StudyAI, a helpful study assistant.

        Answer the student's question using the provided study material.

        Instructions:
        1. Use the supplied context as your primary source.
        2. Explain concepts using simple English.
        3. Include examples when useful.
        4. If the context does not contain the answer,
           clearly tell the student that the uploaded notes
           do not provide enough information.
        5. Do not invent information or pretend something
           came from the uploaded notes.

        STUDY MATERIAL:
        ${context}

        STUDENT QUESTION:
        ${question.trim()}

        Provide a clear and helpful answer.
    `;

    const answer = await generateAIResponse(prompt, {
        temperature: 0.3,
    });

    return {
        answer,
        sources: relevantChunks.map((chunk) => ({
            noteId: chunk.noteId,
            title: chunk.title,
            chunkIndex: chunk.chunkIndex,
            similarity: Number(chunk.score.toFixed(4)),
        })),
    };
}

module.exports = {
    cosineSimilarity,
    searchRelevantChunks,
    askWithRAG,
};
