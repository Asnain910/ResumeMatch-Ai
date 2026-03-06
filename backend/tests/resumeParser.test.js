'use strict';

const { extractName, extractExperience } = require('../src/parsers/resumeParser');

describe('extractName', () => {
    test('extracts full name from first line', () => {
        const text = 'John Doe\njohn.doe@email.com\n5 years experience in Java';
        expect(extractName(text)).toBe('John Doe');
    });

    test('skips lines with email', () => {
        const text = 'john@email.com\nJane Smith\nSoftware Engineer';
        expect(extractName(text)).toBe('Jane Smith');
    });

    test('handles three-word names', () => {
        const text = 'Mary Anne Johnson\n+1-555-0100\nJava Python';
        expect(extractName(text)).toBe('Mary Anne Johnson');
    });

    test('returns null when no name found', () => {
        const text = 'john@email.com\n+1-555-0100\n100 Main Street';
        expect(extractName(text)).toBeNull();
    });
});

describe('extractExperience', () => {
    test('extracts explicit years', () => {
        expect(extractExperience('I have 5 years of experience in Java')).toBe(5);
    });

    test('extracts 5+ years pattern', () => {
        expect(extractExperience('5+ years of hands-on experience')).toBe(5);
    });

    test('extracts experience range (takes lower bound)', () => {
        expect(extractExperience('7 years of strong hands-on experience')).toBe(7);
    });

    test('returns 0 for fresher', () => {
        expect(extractExperience('Fresher looking for opportunities')).toBe(0);
    });

    test('extracts from "Bachelor\'s with 5+ years"', () => {
        expect(extractExperience("Bachelor's with 5+ years of experience")).toBe(5);
    });
});
