'use strict';

const path = require('path');
const fs = require('fs');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const DB_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const adapter = new FileSync(path.join(DB_DIR, 'db.json'));
const db = low(adapter);

// Set defaults
db.defaults({ resumes: [], jobs: [], matches: [] }).write();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function nextId(collection) {
    const items = db.get(collection).value();
    return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
}

// ─── Resume helpers ──────────────────────────────────────────────────────────

function saveResume({ name, salary, yearOfExperience, resumeSkills, rawText, filename }) {
    const id = nextId('resumes');
    db.get('resumes').push({
        id, name, salary,
        yearOfExperience: yearOfExperience ?? null,
        skills: resumeSkills || [],
        rawText,
        filename,
        createdAt: new Date().toISOString(),
    }).write();
    return id;
}

function getResume(id) {
    return db.get('resumes').find({ id: parseInt(id, 10) }).value() || null;
}

function listResumes() {
    return db.get('resumes').map(r => ({
        id: r.id, name: r.name, salary: r.salary,
        yearOfExperience: r.yearOfExperience,
        skills: r.skills, filename: r.filename, createdAt: r.createdAt,
    })).value();
}

// ─── Job helpers ──────────────────────────────────────────────────────────────

function saveJob({ jobId, role, salary, yearOfExperience, aboutRole, requiredSkills, optionalSkills, allSkills, rawText }) {
    // Remove existing entry with same jobId
    db.get('jobs').remove({ jobId }).write();
    db.get('jobs').push({
        id: nextId('jobs'), jobId, role, salary,
        yearOfExperience: yearOfExperience ?? null,
        aboutRole,
        requiredSkills: requiredSkills || [],
        optionalSkills: optionalSkills || [],
        all_skills: allSkills || [],
        rawText,
        createdAt: new Date().toISOString(),
    }).write();
    return jobId;
}

function getJob(jobId) {
    return db.get('jobs').find({ jobId }).value() || null;
}

function listJobs() {
    return db.get('jobs').map(j => ({
        id: j.id, jobId: j.jobId, role: j.role, salary: j.salary,
        yearOfExperience: j.yearOfExperience, aboutRole: j.aboutRole,
        all_skills: j.all_skills, createdAt: j.createdAt,
    })).value();
}

// ─── Match helpers ────────────────────────────────────────────────────────────

function saveMatch({ resumeId, jobId, matchingScore, skillsAnalysis }) {
    db.get('matches').remove({ resumeId, jobId }).write();
    db.get('matches').push({
        id: nextId('matches'), resumeId, jobId, matchingScore,
        skillsAnalysis: skillsAnalysis || [],
        createdAt: new Date().toISOString(),
    }).write();
}

function getMatchesForResume(resumeId) {
    const matches = db.get('matches').filter({ resumeId }).sortBy(m => -m.matchingScore).value();
    return matches.map(m => {
        const job = getJob(m.jobId) || {};
        return {
            jobId: m.jobId,
            role: job.role,
            aboutRole: job.aboutRole,
            skillsAnalysis: m.skillsAnalysis,
            matchingScore: m.matchingScore,
        };
    });
}

module.exports = { saveResume, getResume, listResumes, saveJob, getJob, listJobs, saveMatch, getMatchesForResume };
