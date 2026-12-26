// BIOBUZZ Competition Manual sections 9, 10 and 16, read with Team Updates 00 to 15.
// https://ftc-resources.firstinspires.org/ftc/game/cm-html
export const checkedThrough = "Team Update 15, December 24, 2026";
export const manualUrl = "https://ftc-resources.firstinspires.org/ftc/game/cm-html";

export const scoring = [
  {
    title: "Points in auto",
    rows: [
      ["Leave the wall", "3"],
      ["Park", "5"],
      ["Hive tip", "20"],
    ],
  },
  {
    title: "Points in teleop",
    rows: [
      ["Hive tip", "20"],
      ["Each ball left in the raised cell", "2"],
      ["Bottom nectar bonus, per flower", "5"],
      ["Each ball in a flower you own", "2"],
      ["Each ball in your garden", "1"],
      ["Park", "5"],
    ],
  },
  {
    title: "Ranking points",
    rows: [
      ["Win", "3 RP"],
      ["Tie", "1 RP"],
      ["Swarm: 16 leave and park points", "1 RP"],
      ["Pollinator 1: 4 tips", "1 RP"],
      ["Pollinator 2: 7 tips", "1 RP"],
    ],
    note: "Regional championships use the same numbers. FIRST Championship numbers are not out yet. Premier events can set their own.",
  },
  {
    title: "Fouls, points to the other alliance",
    rows: [
      ["Minor foul", "5"],
      ["Major foul", "20"],
    ],
  },
  {
    title: "Match clock",
    rows: [
      ["Auto", "2:30 to 2:00"],
      ["Drivers pick up controllers", "8 seconds"],
      ["Teleop", "2:00 to 0:00"],
      ["Flowers open, all nectar can come in", "1:00"],
      ["Train whistle, final 20 seconds", "0:20"],
    ],
  },
];

export const terms = [
  {
    title: "Game pieces",
    rows: [
      ["Pollen", "Yellow ball, 2.8 inches wide. There are 40 in a match, and either alliance can use them."],
      ["Nectar", "Bigger ball, 3.6 inches wide, in the alliance color. Each alliance has 8, and robots may not control the other alliance's nectar."],
    ],
  },
  {
    title: "On the field",
    rows: [
      ["Hive", "The seesaw in the middle of the field. There is one for red and one for blue."],
      ["Cell", "The open box on each end of a hive. One faces up and the other faces down."],
      ["Flower", "One of four tubes on the field wall. Balls go in at the top to score, from 1:00 on. Robots can take pollen out at the bottom."],
      ["Garden", "A taped strip in a corner of the field, one per alliance. Balls in it at the end score for that alliance, whoever put them there."],
      ["Loading zone", "The taped box at the wall by each alliance. Robots park here."],
    ],
  },
  {
    title: "What robots do",
    rows: [
      ["Tip", "Robots launch balls into the raised cell until the hive swings over to its other side. Each tip also lets the alliance bring in one more nectar."],
      ["Leave", "The robot moves off the wall during auto."],
      ["Park", "The robot is at least partly in its own loading zone when auto or the match ends."],
      ["Own a flower", "The alliance with the highest nectar in a flower owns it, and scores every ball that counts in it."],
      ["Bottom nectar bonus", "Goes to the alliance with the lowest nectar in a flower."],
      ["Pin", "A robot blocks an opponent so that it cannot move."],
    ],
  },
  {
    title: "Ranking",
    rows: [
      ["Swarm", "Ranking point for enough leave and park points together."],
      ["Pollinator 1 and 2", "Ranking points for enough hive tips."],
      ["Ranking score", "A team's average ranking points per qualification match."],
      ["Surrogate", "A team that plays an extra qualification match. It does not count for that team's ranking."],
    ],
  },
  {
    title: "People and calls",
    rows: [
      ["Drive team", "Up to 4 people from one team who run the robot in a match."],
      ["Human player", "The drive team member who handles the balls."],
      ["Yellow card", "A warning from the head referee."],
      ["Red card", "The team is disqualified for that match."],
      ["Disabled", "A referee has the robot stopped for the rest of the match."],
    ],
  },
];
