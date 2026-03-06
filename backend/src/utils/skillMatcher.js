'use strict';

const { SKILLS, SKILL_ALIASES, SKILLS_LOWER_SET } = require('./skillDictionary');

/**
 * Normalize a string for comparison:
 * lowercase, collapse whitespace, remove special chars except #+./
 */
function normalizeStr(str) {
    return str
        .toLowerCase()
        .replace(/[^a-z0-9#+.\s/-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Resolve a raw token/phrase to a canonical skill name.
 * Returns canonical name or null if not a known skill.
 */
function resolveSkill(phrase) {
    const norm = normalizeStr(phrase);
    if (SKILL_ALIASES[norm]) return SKILL_ALIASES[norm];
    if (SKILLS_LOWER_SET.has(norm)) {
        // Find the canonical (properly-cased) version
        return SKILLS.find(s => s.toLowerCase() === norm) || phrase;
    }
    return null;
}

/**
 * Extract all skills from a block of text.
 * Uses greedy longest-first matching against the skill dictionary.
 * @param {string} text - Raw text to scan
 * @returns {string[]} Array of unique canonical skill names found
 */
function extractSkills(text) {
    if (!text) return [];

    // Normalise the text for matching
    const normText = ' ' + normalizeStr(text) + ' ';
    const found = new Set();

    for (const skill of SKILLS) {
        const skillLower = skill.toLowerCase();
        // Build a regex that requires word boundaries around the skill
        // Escape special regex chars
        const escaped = skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Use word boundaries; for short tokens like "r", "c" require stricter context
        let pattern;
        if (skillLower.length <= 2) {
            // Only match short skills when surrounded by non-alphanumeric chars
            pattern = new RegExp(`(?<![a-z0-9#])${escaped}(?![a-z0-9#])`, 'g');
        } else {
            pattern = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'g');
        }

        if (pattern.test(normText)) {
            found.add(skill);
        }
    }

    // Also check alias map for any aliases present in the text
    for (const [alias, canonical] of Object.entries(SKILL_ALIASES)) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'g');
        if (pattern.test(normText)) {
            found.add(canonical);
        }
    }

    return [...found];
}

/**
 * Calculate skill matching score between resume skills and JD skills.
 * @param {string[]} resumeSkills - Canonical skill names from resume
 * @param {string[]} jdSkills     - Canonical skill names from JD (required + optional)
 * @returns {{ skillsAnalysis: Array, matchingScore: number }}
 */
function calculateMatch(resumeSkills, jdSkills) {
    if (!jdSkills || jdSkills.length === 0) {
        return { skillsAnalysis: [], matchingScore: 0 };
    }

    const resumeSet = new Set(resumeSkills.map(s => s.toLowerCase()));

    const skillsAnalysis = jdSkills.map(skill => ({
        skill,
        presentInResume: resumeSet.has(skill.toLowerCase()),
    }));

    const matched = skillsAnalysis.filter(s => s.presentInResume).length;
    const matchingScore = Math.round((matched / jdSkills.length) * 100);

    return { skillsAnalysis, matchingScore };
}

module.exports = { extractSkills, calculateMatch, resolveSkill };
