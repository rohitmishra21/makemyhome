import { averageTaskScore, overallProgress, percentOf, stageProgress } from "@/lib/progress";

describe("progress calculations (Database Design §5)", () => {
  it("scores tasks 0 / 50 / 100 and ignores optional tasks", () => {
    expect(
      averageTaskScore([
        { status: "completed", isRequired: true },
        { status: "in_progress", isRequired: true },
        { status: "not_started", isRequired: false },
      ]),
    ).toBe(75);
  });

  it("treats a stage with no tasks as a milestone", () => {
    expect(stageProgress("completed", [])).toBe(100);
    expect(stageProgress("in_progress", [])).toBe(0);
  });

  it("weights stages for overall progress", () => {
    // 40 weight fully done + 15 weight at 60% out of 100 → 49%
    expect(
      overallProgress([
        { weight: 40, percent: 100 },
        { weight: 15, percent: 60 },
        { weight: 45, percent: 0 },
      ]),
    ).toBe(49);
    expect(overallProgress([])).toBe(0);
  });

  it("calculates whole-number shares", () => {
    expect(percentOf(3000000, 4250000)).toBe(71);
    expect(percentOf(5, 0)).toBe(0);
  });
});
