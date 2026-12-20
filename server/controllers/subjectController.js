
const Subject = require("../models/Subject");

// Create a new subject
const createSubject = async (req, res, next) => {
    try {
        const { name, description, color } = req.body;

        const subject = await Subject.create({
            name,
            description,
            color,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Subject created successfully",
            data: subject
        });
    } catch (error) {
        next(error);
    }
};

// Get all subjects belonging to the logged-in user
const getSubjects = async (req, res, next) => {
    try {
        const subjects = await Subject.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: subjects.length,
            data: subjects
        });
    } catch (error) {
        next(error);
    }
};

// Update a subject
const updateSubject = async (req, res, next) => {
    try {
        const { name, description, color } = req.body;

        const subject = await Subject.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            { name, description, color },
            {
                new: true,
                runValidators: true
            }
        );

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Subject updated successfully",
            data: subject
        });
    } catch (error) {
        next(error);
    }
};

// Delete a subject
const deleteSubject = async (req, res, next) => {
    try {
        const subject = await Subject.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!subject) {
            return res.status(404).json({
                success: false,
                message: "Subject not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Subject deleted successfully",
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createSubject,
    getSubjects,
    updateSubject,
    deleteSubject
};
