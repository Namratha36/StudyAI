
const express = require("express");
const router = express.Router();

const {
    createSubject,
    getSubjects,
    updateSubject,
    deleteSubject
} = require("../controllers/subjectController");

const { protect } = require("../middleware/auth");

// All subject routes require authentication
router.use(protect);

router.route("/")
    .post(createSubject)
    .get(getSubjects);

router.route("/:id")
    .put(updateSubject)
    .delete(deleteSubject);

module.exports = router;
