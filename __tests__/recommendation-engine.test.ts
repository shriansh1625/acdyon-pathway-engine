import { describe, expect, it } from 'vitest';
import { recommendPathway } from '@/lib/recommendation-engine';
import type { FormData } from '@/types';

describe('recommendPathway', () => {
  it('recommends certification for early-career technical profile', () => {
    const input: FormData = {
      fullName: 'Alex Chen',
      email: 'alex@example.com',
      highestQualification: 'bachelors',
      yearsOfExperience: 1,
      currentProfession: 'Software Developer',
      careerGoal:
        'I want to get certified in cloud computing to advance my technical career in industry',
    };

    const result = recommendPathway(input);
    expect(result.recommendation).toBe('certification');
    expect(result.confidence).toBeGreaterThanOrEqual(0.3);
    expect(result.confidence).toBeLessThanOrEqual(0.95);
  });

  it('recommends DBA for senior business leader', () => {
    const input: FormData = {
      fullName: 'Jordan Lee',
      email: 'jordan@example.com',
      highestQualification: 'masters',
      yearsOfExperience: 10,
      currentProfession: 'Business Consultant',
      careerGoal: 'Transition to executive leadership in corporate strategy and management consulting',
    };

    const result = recommendPathway(input);
    expect(result.recommendation).toBe('dba');
  });

  it('recommends PhD for academic researcher', () => {
    const input: FormData = {
      fullName: 'Sam Rivera',
      email: 'sam@example.com',
      highestQualification: 'masters',
      yearsOfExperience: 5,
      currentProfession: 'University Lecturer',
      careerGoal: 'Pursue original research in computational linguistics and become a tenured professor',
    };

    const result = recommendPathway(input);
    expect(result.recommendation).toBe('phd');
  });

  it('recommends honorary doctorate for senior executive', () => {
    const input: FormData = {
      fullName: 'Morgan Blake',
      email: 'morgan@example.com',
      highestQualification: 'masters',
      yearsOfExperience: 22,
      currentProfession: 'CEO of nonprofit',
      careerGoal:
        'Leverage my decades of social entrepreneurship to mentor the next generation of leaders',
    };

    const result = recommendPathway(input);
    expect(result.recommendation).toBe('honorary_doctorate');
  });

  it('recommends certification for creative professional', () => {
    const input: FormData = {
      fullName: 'Taylor Kim',
      email: 'taylor@example.com',
      highestQualification: 'diploma',
      yearsOfExperience: 4,
      currentProfession: 'Graphic Designer',
      careerGoal: 'Build a portfolio of design skills and get recognized in the creative industry',
    };

    const result = recommendPathway(input);
    expect(result.recommendation).toBe('certification');
  });
});
