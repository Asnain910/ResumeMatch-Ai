'use strict';

const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');
const { extractSkills } = require('../utils/skillMatcher');

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Extract raw text from an uploaded file buffer based on MIME / extension */
async function extractText(buffer, mimetype, originalname) {
    const ext = path.extname(originalname || '').toLowerCase();

    if (mimetype === 'application/pdf' || ext === '.pdf') {
        const data = await pdfParse(buffer);
        return data.text;
    }

    if (
        mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        ext === '.docx'
    ) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    }

    // Plain text / fallback
    return buffer.toString('utf-8');
}

/** Extract candidate name from the first few lines of a resume */
function extractName(text) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    for (const line of lines.slice(0, 8)) {
        // Skip lines containing email, phone, URL, or digits suggesting a date/address
        if (/[@()+\d]/.test(line)) continue;
        if (/http|www\.|linkedin|github/i.test(line)) continue;
        if (line.length < 2 || line.length > 60) continue;

        const words = line.split(/\s+/);
        if (words.length < 2 || words.length > 5) continue;

        // Each word should start with an uppercase letter (Title Case / ALL CAPS)
        if (words.every(w => /^[A-ZÁÉÍÓÚ][a-zA-Z''-]*$/.test(w))) {
            return line;
        }
    }
    return null;
}

/** Extract years of experience from resume text */
function extractExperience(text) {
    // Pattern A: "X years of experience" / "X+ years" / "X-Y years"
    const explicitPatterns = [
        /(\d+(?:\.\d+)?)\s*\+?\s*(?:to\s*\d+)?\s*years?\s*(?:of\s*)?(?:strong\s*)?(?:hands[\s-]?on\s*)?(?:relevant\s*)?(?:software\s*)?(?:professional\s*)?(?:work\s*)?experience/i,
        /(\d+(?:\.\d+)?)\s*\+?\s*years?\s*(?:of\s*)?(?:strong\s*)?(?:hands[\s-]?on\s*)?experience/i,
        /experience\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*\+?\s*years?/i,
        /(\d+(?:\.\d+)?)\s*\+?\s*yrs?\s*(?:of\s*)?exp/i,
    ];

    for (const pat of explicitPatterns) {
        const m = text.match(pat);
        if (m) return parseFloat(m[1]);
    }

    // Pattern B: Fresher / Entry-level
    if (/\b(fresher|entry[\s-]?level|0[\s-]?years?\s*(?:of\s*)?exp)\b/i.test(text)) return 0;

    // Pattern C: Calculate from date ranges in work history
    const totalMonths = calculateMonthsFromDateRanges(text);
    if (totalMonths > 0) return parseFloat((totalMonths / 12).toFixed(1));

    return null;
}

/** Month name → index (1-based) */
const MONTH_MAP = {
    jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
    apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
    aug: 8, august: 8, sep: 9, sept: 9, september: 9,
    oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

/** Calculate total months from date ranges (e.g. "Jan 2020 – Mar 2023") */
function calculateMonthsFromDateRanges(text) {
    // Match: Month Year – Month Year | Present
    const rangePattern =
        /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*[',.]?\s*(\d{4})\s*[-–—to]+\s*(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|present|current|now)\s*[',.]?\s*(\d{4})?/gi;

    const now = new Date();
    let totalMonths = 0;
    let match;

    while ((match = rangePattern.exec(text)) !== null) {
        const startMonth = MONTH_MAP[match[1].toLowerCase().slice(0, 3)] || 1;
        const startYear = parseInt(match[2], 10);

        let endMonth, endYear;
        const endToken = match[3].toLowerCase().slice(0, 3);
        if (['pre', 'cur', 'now'].includes(endToken)) {
            endMonth = now.getMonth() + 1;
            endYear = now.getFullYear();
        } else {
            endMonth = MONTH_MAP[endToken] || 1;
            endYear = parseInt(match[4] || match[2], 10);
        }

        if (startYear >= 1990 && endYear >= startYear) {
            totalMonths += (endYear - startYear) * 12 + (endMonth - startMonth);
        }
    }

    return Math.max(0, totalMonths);
}

/** Extract expected salary from resume (e.g. from objective/summary section) */
function extractSalaryFromResume(text) {
    const patterns = [
        /(?:expected|desired|current|looking\s*for)[^.\n]*?(?:salary|ctc|compensation)[^.\n]*?(\$[\d,.]+(?:\s*[-–]\s*\$[\d,.]+)?(?:\s*(?:per\s*year|\/year|annually|lpa|k))?|\d+\.?\d*\s*(?:lpa|lakhs?))/i,
        /(?:salary|ctc|compensation)\s*(?:expectation|expected)?\s*[:\-]?\s*(\$[\d,.]+|\d+\.?\d*\s*(?:lpa|lakhs?))/i,
    ];
    for (const pat of patterns) {
        const m = text.match(pat);
        if (m) return m[1].trim();
    }
    return null;
}

// ─── Main Export ────────────────────────────────────────────────────────────

/**
 * Parse a resume buffer and return structured data.
 * @param {Buffer} buffer - File buffer
 * @param {string} mimetype - MIME type of the file
 * @param {string} originalname - Original file name
 * @returns {Promise<Object>} Parsed resume data
 */
async function parseResume(buffer, mimetype, originalname) {
    const text = await extractText(buffer, mimetype, originalname);

    const name = extractName(text);
    const skills = extractSkills(text);
    const yearOfExperience = extractExperience(text);
    const salary = extractSalaryFromResume(text);

    return {
        name,
        salary,
        yearOfExperience,
        resumeSkills: skills,
        rawText: text,
    };
}

module.exports = { parseResume, extractName, extractExperience, extractSkills };
