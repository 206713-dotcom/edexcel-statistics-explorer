import { describe, expect, it } from "vitest";
import {
  buildExamQuestion,
  EXAM_QUESTION_COUNT,
  examQuestionCounts,
  type Difficulty,
} from "@/lib/examQuestions";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

describe("exam question bank", () => {
  it("contains 390 questions with more than 200 new variants", () => {
    expect(EXAM_QUESTION_COUNT).toBe(390);
    expect(examQuestionCounts).toEqual({ easy: 100, medium: 140, hard: 150 });
  });

  it.each(difficulties)("has unique, complete %s questions", (difficulty) => {
    const questions = Array.from(
      { length: examQuestionCounts[difficulty] },
      (_, seed) => buildExamQuestion(difficulty, seed),
    );

    expect(new Set(questions.map((question) => question.id)).size).toBe(
      questions.length,
    );
    expect(new Set(questions.map((question) => question.prompt)).size).toBe(
      questions.length,
    );

    questions.forEach((question) => {
      expect(Number.isFinite(question.answer)).toBe(true);
      expect(question.tolerance).toBeGreaterThan(0);
      expect(question.answerDigits).toBeGreaterThanOrEqual(0);
      expect(question.hints.length).toBeGreaterThanOrEqual(2);
      expect(question.solution.length).toBeGreaterThanOrEqual(2);
      expect(question.marks).toBeGreaterThanOrEqual(2);
    });
  });
});

