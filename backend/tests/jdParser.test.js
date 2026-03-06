'use strict';

const { extractSalary, extractExperience } = require('../src/parsers/jdParser');

describe('extractSalary', () => {
    test('parses USD range', () => {
        const salary = extractSalary('The compensation range for this position is $180,000 - $220,000');
        expect(salary).toMatch(/\$180,000/);
    });

    test('parses LPA', () => {
        expect(extractSalary('Salary: 12 LPA')).toMatch(/12 LPA/i);
    });

    test('parses hourly to annual range', () => {
        const salary = extractSalary('$58.65/hour to $181,000/year + bonus + equity');
        expect(salary).toBeTruthy();
    });

    test('parses range with double dash', () => {
        const salary = extractSalary('$139,000 -- $257,550 annually');
        expect(salary).toMatch(/\$139,000/);
    });

    test('parses base range in text block', () => {
        const salary = extractSalary('The base compensation range for this role in the posted location is: 61087 - 104364');
        expect(salary).toBeTruthy();
    });

    test('returns null when no salary found', () => {
        expect(extractSalary('Competitive compensation based on experience')).toBeNull();
    });
});

describe('extractExperience (JD)', () => {
    test('extracts minimum years from JD', () => {
        expect(extractExperience('5-7 + years of relevant experience')).toBe(5);
    });

    test('extracts 3+ years', () => {
        expect(extractExperience('3+ years of experience in software engineering')).toBe(3);
    });

    test('extracts 7 years hands-on', () => {
        expect(extractExperience('Should have 7 years of strong handson experience')).toBe(7);
    });

    test('returns 0 for fresher/entry-level', () => {
        expect(extractExperience('PhD with 0+ years of experience')).toBe(0);
    });
});
