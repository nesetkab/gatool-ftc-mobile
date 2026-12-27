import { describe, expect, it } from "vitest";
import { penaltyPointsOf } from "./penaltyPoints";

describe("penaltyPointsOf", () => {
  // The 2026 world record: red scored 400, and blue gave away 380 of them.
  const match = { scoreRedFinal: 400, scoreRedFoul: 0, scoreBlueFinal: 26, scoreBlueFoul: 380 };

  it("reads FTC fouls from the alliance that gave them away", () => {
    expect(penaltyPointsOf(match, "Red", true)).toBe(380);
    expect(penaltyPointsOf(match, "Blue", true)).toBe(0);
  });

  it("reads FRC fouls from the alliance that got them", () => {
    expect(penaltyPointsOf(match, "Red", false)).toBe(0);
    expect(penaltyPointsOf(match, "Blue", false)).toBe(380);
  });

  it("does not guess", () => {
    expect(penaltyPointsOf({}, "Red", true)).toBeNull();
    expect(penaltyPointsOf(undefined, "Red", true)).toBeNull();
  });
});
