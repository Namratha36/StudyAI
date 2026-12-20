
const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Subject name is required"],
            trim: true,
            maxlength: 50
        },

        description: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },

        color: {
            type: String,
            default: "#64748b"
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate subject names for the same user.
subjectSchema.index(
    { userId: 1, name: 1 },
    { unique: true }
);

module.exports = mongoose.model("Subject", subjectSchema);
