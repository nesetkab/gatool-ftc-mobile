const tips = (count) => (count ? `${count} ${count === 1 ? "tip" : "tips"}` : "");

function foulText({ majorFouls = 0, minorFouls = 0 }) {
  return [majorFouls && `${majorFouls} major`, minorFouls && `${minorFouls} minor`].filter(Boolean).join(", ");
}

/**
 * This season's FTC score as a few short sections, or null for any other game.
 * Every row is [name, value for red, value for blue, options].
 */
export function scoreBreakdown(match) {
  const alliances = match?.scores?.alliances ?? [];
  const red = alliances.find(({ alliance }) => alliance === "Red");
  const blue = alliances.find(({ alliance }) => alliance === "Blue");
  if (red?.autoHiveTips == null || blue?.autoHiveTips == null) return null;

  const row = (name, key, options) => [name, red[key], blue[key], options];
  const sections = [
    {
      title: "Auto",
      rows: [
        row("Leave", "autoLeavePoints"),
        row("Park", "autoParkPoints"),
        row("Hive", "autoHivePoints", { red: tips(red.autoHiveTips), blue: tips(blue.autoHiveTips) }),
        row("Total", "autoPoints", { total: true }),
      ],
    },
    {
      title: "Teleop",
      rows: [
        row("Hive", "teleopHivePoints", { red: tips(red.teleopHiveTips), blue: tips(blue.teleopHiveTips) }),
        row("Flowers", "teleopFlowerPoints"),
        row("Garden", "teleopGardenPoints"),
        row("Park", "teleopParkPoints"),
        row("Total", "teleopPoints", { total: true }),
      ],
    },
  ];

  if (red.foulPointsCommitted || blue.foulPointsCommitted) {
    // Points go to the side that was fouled, so read the other side's fouls.
    sections.push({
      title: "Points from opponent fouls",
      rows: [
        ["Fouls", blue.foulPointsCommitted, red.foulPointsCommitted, { red: foulText(blue), blue: foulText(red) }],
      ],
    });
  }

  if (match.scores.matchLevel === "QUALIFICATION") {
    const result = (own, other) => (own === other ? 1 : own > other ? 3 : 0);
    const redResult = result(red.totalPoints, blue.totalPoints);
    const blueResult = result(blue.totalPoints, red.totalPoints);
    const bonuses = ["swarmRP", "pollinator1RP", "pollinator2RP"];
    const total = (side, points) => points + bonuses.filter((key) => side[key]).length;
    sections.push({
      title: "Ranking points",
      rows: [
        [redResult === 1 ? "Tie" : "Win", redResult, blueResult],
        ["Swarm", Number(red.swarmRP), Number(blue.swarmRP)],
        ["Pollinator 1", Number(red.pollinator1RP), Number(blue.pollinator1RP)],
        ["Pollinator 2", Number(red.pollinator2RP), Number(blue.pollinator2RP)],
        ["Total", total(red, redResult), total(blue, blueResult), { total: true }],
      ],
    });
  }
  return sections;
}
