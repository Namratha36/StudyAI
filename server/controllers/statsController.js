
const mongoose = require("mongoose");
const Task = require("../models/Task");

// Get dashboard analytics
const getDashboardStats = async (req, res, next) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        // Total tasks
        const totalTasks = await Task.countDocuments({ userId });

        // Tasks grouped by status
        const statusStats = await Task.aggregate([
            { $match: { userId } },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Tasks grouped by priority
        const priorityStats = await Task.aggregate([
            { $match: { userId } },
            {
                $group: {
                    _id: "$priority",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Tasks grouped by subject
        const subjectStats = await Task.aggregate([
            { $match: { userId } },
            {
                $group: {
                    _id: "$subjectId",
                    subjectName: { $first: "$subject" },
                    count: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "subjects",
                    localField: "_id",
                    foreignField: "_id",
                    as: "subjectDetails"
                }
            },
            {
                $unwind: {
                    path: "$subjectDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 0,
                    subjectId: "$_id",
                    name: {
                        $ifNull: [
                            "$subjectDetails.name",
                            "$subjectName"
                        ]
                    },
                    color: "$subjectDetails.color",
                    count: 1
                }
            }
        ]);

        // Weekly progress: last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const weeklyProgress = await Task.aggregate([
            {
                $match: {
                    userId,
                    status: "completed",
                    updatedAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$updatedAt"
                        }
                    },
                    completedTasks: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Prepare status counts
        const statusCounts = {
            pending: 0,
            completed: 0,
            "in-progress": 0
        };

        statusStats.forEach(item => {
            statusCounts[item._id] = item.count;
        });

        // Prepare priority counts
        const priorityCounts = {
            High: 0,
            Medium: 0,
            Low: 0
        };

        priorityStats.forEach(item => {
            priorityCounts[item._id] = item.count;
        });

        res.status(200).json({
            success: true,
            data: {
                totalTasks,
                statusCounts,
                priorityCounts,
                subjectStats,
                weeklyProgress
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDashboardStats };
