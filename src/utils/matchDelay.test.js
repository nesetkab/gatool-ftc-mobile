import moment from "moment";
import { describe, expect, it } from "vitest";
import { matchDelay, matchStatusText } from "./matchDelay";

const startTime = "2026-12-05T11:00:00";
const at = (time) => moment(`2026-12-05T${time}`);

describe("matchDelay", () => {
  it.each([["10:50:00", -10, "success"], ["11:09:00", 9, "success"], ["11:10:00", 10, "warning"], ["11:20:00", 20, "danger"]])(
    "at %s it is %i minutes, %s",
    (time, minutes, level) => expect(matchDelay({ startTime }, at(time))).toEqual({ minutes, level })
  );
  it("uses the real start once the match is played", () => {
    expect(matchDelay({ startTime, actualStartTime: "2026-12-05T11:04:00" }, at("15:00:00")).minutes).toBe(4);
  });
  it("has no delay without a schedule", () => {
    expect(matchDelay(null)).toEqual({ minutes: null, level: "success" });
  });
});

describe("matchStatusText", () => {
  it("says it in words", () => {
    expect(matchStatusText({ startTime }, at("10:50:00"))).toBe("11:00 am, in 10 min");
    expect(matchStatusText({ startTime }, at("11:00:30"))).toBe("11:00 am, now");
    expect(matchStatusText({ startTime }, at("11:12:00"))).toBe("11:00 am, 12 min late");
    expect(matchStatusText({ startTime, actualStartTime: startTime }, at("12:00:00"), "h:mm:ss a")).toBe("Played Sat 11:00 am");
    expect(matchStatusText(undefined)).toBe("Unscheduled");
  });
  it("shows the date when the event is not today", () => {
    expect(matchStatusText({ startTime }, moment("2026-12-01T09:00:00"), "HH:mm:ss")).toBe("Sat Dec 5, 11:00");
  });
});
