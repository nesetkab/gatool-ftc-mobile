import { describe, expect, it } from "vitest";
import { MATCH_LENGTH, timerAt } from "./matchTimer";

describe("timerAt", () => {
  it.each([
    [0, "2:30", "Auto"],
    [0.4, "2:30", "Auto"],
    [1, "2:29", "Auto"],
    [29.9, "2:01", "Auto"],
    [30, "0:08", "Transition"],
    [37.9, "0:01", "Transition"],
    [38, "2:00", "Teleop"],
    [97.9, "1:01", "Teleop"],
    [98, "1:00", "Flowers open"],
    [137, "0:21", "Flowers open"],
    [138, "0:20", "Last 20 seconds"],
    [157.9, "0:01", "Last 20 seconds"],
    [158, "0:00", "Match over"],
    [9999, "0:00", "Match over"],
    [-3, "2:30", "Auto"],
  ])("%s seconds in shows %s, %s", (seconds, clock, label) => {
    expect(timerAt(seconds * 1000)).toMatchObject({ clock, label });
  });

  it("is 2:38 long, with the 8 seconds in the middle", () => {
    expect(MATCH_LENGTH).toBe(158);
  });
});
