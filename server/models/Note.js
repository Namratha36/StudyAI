const mongoose = require("mongoose");

// Each chunk contains a piece of extracted PDF text
// and its corresponding embedding vector.
const noteChunkSchema = new mongoose.Schema(
    {
        chunkIndex: {
            type: Number,
            required: true,
        },
        text: {
            type: String,
            required: true,
        },
        embedding: {
            type: [Number],
            default: [],
        },
    },
    { _id: false }
);

const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        originalName: {
            type: String,
            required: true,
        },

        mimeType: {
            type: String,
            default: "application/pdf",
        },

        fileSize: {
            type: Number,
            required: true,
        },

        extractedText: {
            type: String,
            default: "",
        },

        chunks: {
            type: [noteChunkSchema],
            default: [],
        },

        status: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending",
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Efficiently retrieve notes belonging to a particular student.
noteSchema.index({ userId: 1, createdAt: -1 });

const Note =
    mongoose.models.Note || mongoose.model("Note", noteSchema);

module.exports = Note;