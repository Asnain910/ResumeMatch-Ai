'use strict';

const { extractSkills } = require('../utils/skillMatcher');

// ─── Section Headers ─────────────────────────────────────────────────────────

const REQUIRED_HEADERS = [
    'required qualifications', 'required skills', 'minimum qualifications',
    'basic qualifications', 'must have', 'what you need', 'what you need to succeed',
    'required', 'minimum requirements', 'key requirements',
];

const OPTIONAL_HEADERS = [
    'preferred qualifications', 'desired qualifications', 'desired skills',
    'good to have', 'nice to have', 'desired multipliers', 'bonus',
    'preferred skills', 'what we\'d like', 'optional', 'plus',
];

const ABOUT_HEADERS = [
    'job description', 'position overview', 'about role', 'about the role',
    'the opportunity', 'overview', 'what you\'ll do', 'responsibilities',
    'role responsibilities', 'role overview', 'about the position',
];

// ─── Salary Extraction ───────────────────────────────────────────────────────

function extractSalary(text) {
    const patterns = [
        // $120,000 - $220,000 (USD range)
        /\$[\d,]+(?:\.\d+)?\s*[-–—to]+\s*\$[\d,]+(?:\.\d+)?(?:\s*(?:per\s*year|\/year|annually|\/yr|per\s*annum))?/i,
        // $58.65/hour to $181,000/year
        /\$[\d,.]+\s*(?:\/hour|\/hr)(?:\s*to\s*\$[\d,]+(?:\s*(?:\/year|\/yr|per\s*year|annually))?)?/i,
        // $139,000 -- $257,550 annually
        /\$[\d,]+\s*--?\s*\$[\d,]+(?:\s*(?:annually|per\s*year|\/year))?/i,
        // The base ... range is $X - $Y
        /(?:base\s*(?:salary\s*)?(?:compensation\s*)?range[^$\n]*?)(\$[\d,]+\s*[-–—]+\s*\$[\d,]+)/i,
        // $XXk - $XXXk
        /\$\d+(?:\.\d+)?k\s*[-–—to]+\s*\$\d+(?:\.\d+)?k/i,
        // LPA patterns: 12 LPA / 10-15 LPA
        /\d+\.?\d*\s*(?:to|-)\s*\d+\.?\d*\s*LPA/i,
        /\d+\.?\d*\s*LPA/i,
        // INR: ₹10,00,000 per annum
        /₹[\d,]+(?:\.\d+)?(?:\s*(?:per\s*annum|\/annum|pa|per\s*year))?/i,
        // CTC: Rs. 10 Lakhs
        /(?:CTC|Salary)\s*[:\-]?\s*(?:Rs\.?\s*|₹)?[\d,]+(?:\.\d+)?\s*(?:Lakhs?|LPA|L\.P\.A)/i,
        // Numeric range: 61087 - 104364 (when preceded by "range")
        /(?:range\s+[^$\n]*?is\s*:?\s*)(\d{4,6}\s*[-–]\s*\d{4,6})/i,
    ];

    for (const pat of patterns) {
        const m = text.match(pat);
        if (m) {
            const raw = (m[1] || m[0]).trim();
            // Remove trailing conjunctions/words
            return raw.replace(/\s*(This|The|and|or|per).*$/i, '').trim();
        }
    }
    return null;
}

// ─── Experience Extraction ────────────────────────────────────────────────────

function extractExperience(text) {
    const patterns = [
        // "5-7 + years of relevant experience" (Range first to avoid partial matches)
        /(\d+)(?:\s*[-–]\s*\d+)?\s*\+?\s*years?\s*(?:of\s*)?(?:relevant\s*)?experience/i,
        // "7 years of strong hands-on experience"
        /(\d+(?:\.\d+)?)\s*\+?\s*years?\s*(?:of\s*)?(?:strong\s*)?(?:hands[\s-]?on\s*)?(?:relevant\s*)?(?:professional\s*)?experience/i,
        // "Bachelor's with 5+ years"
        /(?:bachelor|master|phd|degree)\s*(?:'s|s)?\s*(?:with|and)\s*(\d+)\s*\+?\s*years?/i,
        // "3+ years of experience"
        /(\d+)\s*\+\s*years?\s*(?:of\s*experience)?/i,
        // "experience: 4 years"
        /experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*\+?\s*years?/i,
    ];

    for (const pat of patterns) {
        const m = text.match(pat);
        if (m && m[1]) return parseFloat(m[1]);
    }

    if (/\b(fresher|entry[\s-]?level|0\s*years?\s*(?:of\s*)?exp|no\s*experience\s*required)\b/i.test(text)) {
        return 0;
    }

    return null;
}

// ─── About Role Extraction ────────────────────────────────────────────────────

function extractAboutRole(sections) {
    // Try to find an "about role" section
    for (const header of ABOUT_HEADERS) {
        if (sections[header]) {
            const raw = sections[header];
            // Take first 3 meaningful sentences
            const sentences = raw
                .replace(/•|\*|–|—/g, '')
                .split(/(?<=[.!?])\s+/)
                .map(s => s.trim())
                .filter(s => s.length > 30)
                .slice(0, 3);
            if (sentences.length > 0) return sentences.join(' ');
        }
    }
    return null;
}

// ─── Section Splitter ─────────────────────────────────────────────────────────

function splitIntoSections(text) {
    const allHeaders = [
        ...REQUIRED_HEADERS, ...OPTIONAL_HEADERS, ...ABOUT_HEADERS,
        'qualifications', 'skills', 'experience', 'education', 'benefits',
        'closing', 'disclaimer', 'about us', 'who we are', 'our company',
        'compensation', 'pay range', 'salary', 'additional information',
    ];

    // Build a pattern to match any section header
    const escaped = allHeaders.map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const splitRegex = new RegExp(`^(${escaped})\\s*[:\\-]?\\s*$`, 'im');

    const lines = text.split(/\r?\n/);
    const sections = {};
    let currentSection = '__preamble__';
    let buffer = [];

    for (const line of lines) {
        const trimmed = line.trim().toLowerCase();
        const isHeader = allHeaders.some(h => {
            const similarity = trimmed === h || trimmed.startsWith(h + ':') || trimmed.startsWith(h + ' ');
            return similarity && trimmed.length < h.length + 10;
        });

        if (isHeader) {
            sections[currentSection] = buffer.join('\n');
            currentSection = trimmed.replace(/:$/, '').trim();
            buffer = [];
        } else {
            buffer.push(line);
        }
    }
    sections[currentSection] = buffer.join('\n');

    return sections;
}

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Parse a Job Description text and return structured data.
 * @param {string} text - Raw JD text
 * @param {string} [jobId] - Optional job ID
 * @param {string} [role] - Optional role title
 * @returns {Object} Parsed JD data
 */
function parseJD(text, jobId, role) {
    const sections = splitIntoSections(text);

    // Salary from full text (salary can appear anywhere)
    const salary = extractSalary(text);
    const yearOfExperience = extractExperience(text);

    // Extract role name from first few lines if not provided
    let detectedRole = role || null;
    if (!detectedRole) {
        const firstLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        // Look for lines with role keywords
        for (const line of firstLines.slice(0, 15)) {
            if (/\b(engineer|developer|scientist|architect|analyst|manager|lead|specialist)\b/i.test(line)
                && line.length < 80) {
                detectedRole = line;
                break;
            }
        }
    }

    // Collect required skills
    let requiredText = '';
    for (const header of REQUIRED_HEADERS) {
        if (sections[header]) requiredText += ' ' + sections[header];
    }

    // Collect optional skills
    let optionalText = '';
    for (const header of OPTIONAL_HEADERS) {
        if (sections[header]) optionalText += ' ' + sections[header];
    }

    // If sections couldn't be split, use the full text for required
    if (!requiredText.trim()) requiredText = text;

    const requiredSkills = extractSkills(requiredText);
    const optionalSkills = extractSkills(optionalText).filter(s => !requiredSkills.includes(s));

    // All JD skills (required first, then optional)
    const allSkills = [...new Set([...requiredSkills, ...optionalSkills])];

    // About role summary
    const aboutRole = extractAboutRole(sections) || extractAboutRole({ overview: sections['__preamble__'] || '' });

    return {
        jobId: jobId || null,
        role: detectedRole || 'Software Engineer',
        salary,
        yearOfExperience,
        aboutRole,
        requiredSkills,
        optionalSkills,
        allSkills,
        rawText: text,
    };
}

module.exports = { parseJD, extractSalary, extractExperience };
