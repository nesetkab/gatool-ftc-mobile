import { describe, expect, it } from "vitest";
import { awardText, ordinal, plainName, recentAwards, round2, seasonText, teamCity, teamField } from "./teamFacts";

describe("ordinal", () => {
  it.each([[1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [11, "11th"], [12, "12th"], [13, "13th"], [21, "21st"], [112, "112th"]])(
    "%i is %s",
    (number, text) => expect(ordinal(number)).toBe(text)
  );
});

describe("team text", () => {
  it("prefers what the community corrected", () => {
    const team = { nameShort: "Old", updates: { nameShortLocal: "New" } };
    expect(teamField(team, "nameShort")).toBe("New");
    expect(teamField({ nameShort: "Old", updates: { nameShortLocal: "" } }, "nameShort")).toBe("Old");
    expect(teamField(undefined, "nameShort")).toBe("");
  });

  it("names the country only outside the USA", () => {
    expect(teamCity({ city: "Sandy", stateProv: "UT", country: "USA" })).toBe("Sandy, UT");
    expect(teamCity({ city: "Surrey", stateProv: "BC", country: "Canada" })).toBe("Surrey, BC, Canada");
    expect(teamCity({ city: "Sandy", updates: { cityStateLocal: "Near Sandy" } })).toBe("Near Sandy");
  });

  it("counts seasons", () => {
    expect(seasonText({ rookieYear: 2026 }, "2026")).toBe("Rookie season");
    expect(seasonText({ rookieYear: 2014 }, "2026")).toBe("Since 2014, 13th season");
    expect(seasonText({ rookieYear: 2014, updates: { teamYearsNoCompeteLocal: 2 } }, "2026")).toBe("Since 2014, 11th season");
    expect(seasonText({}, "2026")).toBe("");
    expect(seasonText({ rookieYear: 2027 }, "2026")).toBe("Since 2027");
  });
});

describe("awards", () => {
  const team = {
    awards: {
      a: { awards: [{ year: 2024, name: "Think Award", highlight: true }, { year: 2022, name: "Old" }] },
      b: { awards: [{ year: 2026, name: "Connect Award" }, { year: 2026, name: "Inspire Award", highlight: true }] },
      c: null,
    },
  };
  const names = (options) => recentAwards(team, { seasonYear: "2026", ...options }).map((award) => award.name);

  it("puts new and big awards first and drops old ones", () => {
    expect(names()).toEqual(["Inspire Award", "Connect Award", "Think Award"]);
  });
  it("can hide minor awards and shorten the window", () => {
    expect(names({ showMinor: false })).toEqual(["Inspire Award", "Think Award"]);
    expect(names({ years: "1" })).toEqual(["Inspire Award", "Connect Award"]);
  });
  it("handles a team with none", () => expect(recentAwards({}, { seasonYear: 2026 })).toEqual([]));

  it("uses the event name when it has one", () => {
    const award = { eventCode: "USUTSAQ", name: "Inspire Award", eventName: "Fallback" };
    expect(awardText(award, { USUTSAQ: "Beehive Qualifier" })).toBe("Beehive Qualifier: Inspire Award");
    expect(awardText(award, {})).toBe("Fallback: Inspire Award");
    expect(awardText({ eventCode: "X", name: "Award", person: "Sam" })).toBe("X: Award: Sam");
  });
});

it.each([
  ["<i>FIRST</i>® Leadership Award Finalists", "FIRST® Leadership Award Finalists"],
  ["<i>FIRST</i><sup>®</sup> Leadership Award", "FIRST® Leadership Award"],
  ["Inspire Award", "Inspire Award"],
  ["Under < 5 and > 3", "Under < 5 and > 3"],
  [undefined, undefined],
])("plainName takes the tags out of %s", (name, plain) => {
  expect(plainName(name)).toBe(plain);
});

it("round2 cuts to two places and keeps zero", () => {
  expect(round2(88.219)).toBe(88.21);
  expect(round2(0)).toBe(0);
  expect(round2(null)).toBeNull();
  expect(round2("-")).toBeNull();
});
