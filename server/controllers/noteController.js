
const Note = require("../models/Note");

const {
  extractPdfText,
  chunkText,
} = require("../services/pdfService");

const {
  generateEmbedding,
} = require("../services/aiService");

async function uploadPdfController(req, res) {
  try {
    // 1. Get uploaded file
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file.",
      });
    }

    // 2. Get file details
    const {
      buffer,
      originalname,
      mimetype,
      size,
    } = file;

    const title =
      req.body.title ||
      originalname.replace(/\.pdf$/i, "");

    // 3. Extract PDF text
    const extractedText = await extractPdfText(buffer);

    // 4. Split text into chunks
    const textChunks = chunkText(extractedText);

    if (textChunks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No readable content found in the PDF.",
      });
    }

    // 5. Generate embeddings
    const chunks = [];

    for (let index = 0; index < textChunks.length; index++) {
      const text = textChunks[index];

      console.log(
        `Generating embedding ${index + 1}/${textChunks.length}`
      );

      const embedding = await generateEmbedding(
        text,
        "RETRIEVAL_DOCUMENT"
      );

      chunks.push({
        chunkIndex: index,
        text,
        embedding,
      });
    }

    // 6. Save note in MongoDB
    const note = await Note.create({
      title,
      originalName: originalname,
      mimeType: mimetype,
      fileSize: size,
      extractedText,
      chunks,
      status: "completed",
      userId: req.user.id,
    });

    // 7. Send response
    return res.status(201).json({
      success: true,
      message: "PDF uploaded and embeddings generated successfully.",
      data: {
        noteId: note._id,
        title: note.title,
        originalName: note.originalName,
        fileSize: note.fileSize,
        totalChunks: note.chunks.length,
        embeddingDimensions:
          note.chunks[0]?.embedding?.length || 0,
        status: note.status,
      },
    });

  } catch (error) {
    console.error("PDF upload error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to process PDF.",
    });
  }
}

module.exports = {
  uploadPdfController,
};
