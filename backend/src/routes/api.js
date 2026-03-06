'use strict';

const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const { parseResume } = require('../parsers/resumeParser');
const { parseJD } = require('../parsers/jdParser');
const { calculateMatch } = require('../utils/skillMatcher');
const db = require('../db/database');

const router = express.Router();

// ─── Multer — file upload ────────────────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.memoryStorage(); // keep file in memory for parsing
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter: (req, file, cb) => {
        const allowed = ['.pdf', '.docx', '.doc', '.txt'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Only PDF, DOCX, DOC, and TXT files are allowed'));
    },
});

// ─── Helper ──────────────────────────────────────────────────────────────────

function success(res, data, status = 200) {
    res.status(status).json({ success: true, data });
}
function fail(res, message, status = 400) {
    res.status(status).json({ success: false, error: message });
}

// ─── Resume Endpoints ─────────────────────────────────────────────────────────

/**
 * POST /api/resume/upload
 * Upload and parse a resume (PDF / DOCX / TXT).
 * Body: multipart/form-data — field "resume"
 */
router.post('/resume/upload', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) return fail(res, 'No file uploaded. Use field name "resume".');

        const parsed = await parseResume(req.file.buffer, req.file.mimetype, req.file.originalname);
        const resumeId = db.saveResume({ ...parsed, filename: req.file.originalname });

        success(res, { resumeId, ...parsed }, 201);
    } catch (err) {
        console.error('Resume parse error:', err);
        fail(res, `Failed to parse resume: ${err.message}`, 500);
    }
});

/**
 * GET /api/resume
 * List all stored resumes.
 */
router.get('/resume', (req, res) => {
    success(res, db.listResumes());
});

/**
 * GET /api/resume/:id
 * Get a single resume by ID.
 */
router.get('/resume/:id', (req, res) => {
    const resume = db.getResume(parseInt(req.params.id, 10));
    if (!resume) return fail(res, 'Resume not found', 404);
    success(res, resume);
});

// ─── JD Endpoints ────────────────────────────────────────────────────────────

/**
 * POST /api/jd/add
 * Add a Job Description (plain text).
 * Body JSON: { jobId?, role?, text }
 */
router.post('/jd/add', (req, res) => {
    try {
        const { text, jobId, role } = req.body;
        if (!text || text.trim().length < 20) return fail(res, '"text" field is required and must be at least 20 characters.');

        const id = jobId || `JD${uuidv4().slice(0, 6).toUpperCase()}`;
        const parsed = parseJD(text, id, role);
        db.saveJob(parsed);

        success(res, parsed, 201);
    } catch (err) {
        console.error('JD parse error:', err);
        fail(res, `Failed to parse JD: ${err.message}`, 500);
    }
});

/**
 * GET /api/jd
 * List all stored JDs.
 */
router.get('/jd', (req, res) => {
    success(res, db.listJobs());
});

/**
 * GET /api/jd/:jobId
 * Get a single JD.
 */
router.get('/jd/:jobId', (req, res) => {
    const job = db.getJob(req.params.jobId);
    if (!job) return fail(res, 'Job not found', 404);
    success(res, job);
});

// ─── Match Endpoints ──────────────────────────────────────────────────────────

/**
 * POST /api/match
 * Match a resume against one or all JDs.
 * Body JSON: { resumeId, jobId? }
 * If jobId omitted → match against every stored JD.
 */
router.post('/match', (req, res) => {
    try {
        const { resumeId, jobId } = req.body;
        if (!resumeId) return fail(res, '"resumeId" is required.');

        const resume = db.getResume(parseInt(resumeId, 10));
        if (!resume) return fail(res, 'Resume not found', 404);

        const jobs = jobId ? [db.getJob(jobId)].filter(Boolean) : db.listJobs();
        if (jobs.length === 0) return fail(res, 'No jobs found to match against', 404);

        // Expand jobs — listJobs returns summary rows (no all_skills_json → need full row)
        const matchingJobs = jobs.map(j => {
            const fullJob = db.getJob(j.jobId || j.job_id);
            if (!fullJob) return null;

            const allSkills = fullJob.all_skills || [];
            const { skillsAnalysis, matchingScore } = calculateMatch(resume.skills || resume.resumeSkills || [], allSkills);

            db.saveMatch({ resumeId: resume.id, jobId: fullJob.jobId, matchingScore, skillsAnalysis });

            return {
                jobId: fullJob.jobId,
                role: fullJob.role,
                aboutRole: fullJob.aboutRole,
                salary: fullJob.salary,
                skillsAnalysis,
                matchingScore,
            };
        }).filter(Boolean).sort((a, b) => b.matchingScore - a.matchingScore);

        // Build final output that matches the spec
        const output = {
            name: resume.name,
            salary: resume.salary,
            yearOfExperience: resume.yearOfExperience,
            resumeSkills: resume.skills || [],
            matchingJobs,
        };

        success(res, output);
    } catch (err) {
        console.error('Match error:', err);
        fail(res, `Matching failed: ${err.message}`, 500);
    }
});

/**
 * GET /api/match/:resumeId
 * Get stored matching results for a resume.
 */
router.get('/match/:resumeId', (req, res) => {
    const resume = db.getResume(parseInt(req.params.resumeId, 10));
    if (!resume) return fail(res, 'Resume not found', 404);

    const matches = db.getMatchesForResume(resume.id);
    const output = {
        name: resume.name,
        salary: resume.salary,
        yearOfExperience: resume.yearOfExperience,
        resumeSkills: resume.skills || [],
        matchingJobs: matches,
    };
    success(res, output);
});

/**
 * GET /api/health
 * Health check endpoint.
 */
router.get('/health', (req, res) => {
    success(res, { status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
