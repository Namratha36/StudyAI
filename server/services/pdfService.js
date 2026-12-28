const pdfParse = require("pdf-parse");

// Extract text from an uploaded PDF
async function extractPdfText(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error("PDF file is empty.");
  }

  // Verify the actual PDF file signature
  const signature = buffer.subarray(0, 5).toString();

  if (signature !== "%PDF-") {
    throw new Error("Invalid PDF file.");
  }

  const parsedPdf = await pdfParse(buffer);

  const extractedText = parsedPdf.text
    .replace(/\s+/g, " ")
    .trim();

  if (!extractedText) {
    throw new Error(
      "No readable text found in the PDF. Scanned PDFs may require OCR."
    );
  }

  // Prevent excessively large documents
  return extractedText.slice(0, 200000);
}

// Divide text into overlapping chunks
function chunkText(text, chunkSize = 1000, overlap = 150) {
  if (!text || typeof text !== "string") {
    return [];
  }

  if (overlap >= chunkSize) {
    throw new Error("Overlap must be smaller than chunk size.");
  }

  const words = text.split(/\s+/);
  const chunks = [];

  let currentChunk = [];
  let currentLength = 0;

  for (const word of words) {
    const additionalLength =
      currentChunk.length === 0 ? word.length : word.length + 1;

    if (
      currentLength + additionalLength > chunkSize &&
      currentChunk.length > 0
    ) {
      chunks.push(currentChunk.join(" "));

      // Keep some previous words for context
      let overlapWords = [];
      let overlapLength = 0;

      for (let i = currentChunk.length - 1; i >= 0; i--) {
        const wordLength = currentChunk[i].length + 1;

        if (overlapLength + wordLength > overlap) {
          break;
        }

        overlapWords.unshift(currentChunk[i]);
        overlapLength += wordLength;
      }

      currentChunk = overlapWords;
      currentLength = overlapLength;
    }

    currentChunk.push(word);
    currentLength +=
      currentChunk.length === 1 ? word.length : word.length + 1;
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join(" "));
  }

  return chunks;
}

module.exports = {
  extractPdfText,
  chunkText,
};