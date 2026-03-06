'use strict';

const { extractSkills } = require('../src/utils/skillMatcher');
const { calculateMatch } = require('../src/utils/skillMatcher');

describe('extractSkills', () => {
    test('extracts common skills', () => {
        const text = 'Experience with Java, Spring Boot, MySQL, Python, React, Docker';
        const skills = extractSkills(text);
        expect(skills).toContain('Java');
        expect(skills).toContain('Spring Boot');
        expect(skills).toContain('MySQL');
        expect(skills).toContain('Python');
        expect(skills).toContain('React');
        expect(skills).toContain('Docker');
    });

    test('handles alias normalization', () => {
        const text = 'nodejs, k8s, postgres experience required';
        const skills = extractSkills(text);
        expect(skills).toContain('Node.js');
        expect(skills).toContain('Kubernetes');
        expect(skills).toContain('PostgreSQL');
    });

    test('extracts multi-word skills', () => {
        const text = 'Machine Learning, Deep Learning, Natural Language Processing';
        const skills = extractSkills(text);
        expect(skills).toContain('Machine Learning');
        expect(skills).toContain('Deep Learning');
        expect(skills).toContain('Natural Language Processing');
    });
});

describe('calculateMatch', () => {
    test('perfect match scores 100', () => {
        const { matchingScore } = calculateMatch(['Java', 'Python'], ['Java', 'Python']);
        expect(matchingScore).toBe(100);
    });

    test('no match scores 0', () => {
        const { matchingScore } = calculateMatch(['Ruby'], ['Java', 'Python']);
        expect(matchingScore).toBe(0);
    });

    test('partial match scores correctly', () => {
        const { matchingScore } = calculateMatch(['Java'], ['Java', 'Python', 'Docker']);
        expect(matchingScore).toBe(33);
    });

    test('returns skill analysis array', () => {
        const { skillsAnalysis } = calculateMatch(['Java', 'Python'], ['Java', 'Kafka']);
        expect(skillsAnalysis.find(s => s.skill === 'Java').presentInResume).toBe(true);
        expect(skillsAnalysis.find(s => s.skill === 'Kafka').presentInResume).toBe(false);
    });

    test('empty JD skills returns 0', () => {
        const { matchingScore } = calculateMatch(['Java'], []);
        expect(matchingScore).toBe(0);
    });
});
