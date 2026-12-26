// BIOBUZZ Competition Manual sections 9, 10 and 16, read with Team Updates 00 to 15.
// https://ftc-resources.firstinspires.org/ftc/game/cm-html
export const checkedThrough = "Team Update 15, December 24, 2026";
export const manualUrl = "https://ftc-resources.firstinspires.org/ftc/game/cm-html";

// Scoring tiles are [icon, name, value, small print].
export const scoring = [
  {
    title: "Auto",
    tiles: [
      ["leave", "Leave", "3"],
      ["park", "Park", "5"],
      ["tip", "Hive tip", "20"],
    ],
  },
  {
    title: "Teleop",
    tiles: [
      ["tip", "Hive tip", "20"],
      ["cell", "Raised cell", "2", "each ball"],
      ["park", "Park", "5"],
      ["top", "Top nectar", "2", "every ball in it"],
      ["bottom", "Bottom nectar", "5", "each flower"],
      ["garden", "Garden", "1", "each ball"],
    ],
  },
  {
    title: "Ranking points",
    tiles: [
      ["win", "Win", "3"],
      ["tie", "Tie", "1"],
      ["swarm", "Swarm", "1", "16 leave and park points"],
      ["tips4", "Pollinator 1", "1", "4 tips"],
      ["tips7", "Pollinator 2", "1", "7 tips"],
    ],
    note: "Regional championships use the same numbers. FIRST Championship numbers are not out yet. Premier events can set their own.",
  },
  {
    title: "Fouls, for the other alliance",
    tiles: [
      ["minor", "Minor", "5"],
      ["major", "Major", "20"],
    ],
  },
  {
    title: "Match clock",
    tiles: [
      ["auto", "Auto starts", "2:30"],
      ["controller", "Teleop starts", "2:00", "after 8 seconds to grab controllers"],
      ["flower", "Flowers open", "1:00", "and all nectar can come in"],
      ["train", "Train whistle", "0:20"],
    ],
  },
];

// Terms are [icon, name, what it means].
export const terms = [
  {
    title: "Game pieces",
    tiles: [
      ["pollen", "Pollen", "Yellow ball, 2.8 inches wide. There are 40 in a match, and either alliance can use them."],
      ["nectar", "Nectar", "Bigger ball, 3.6 inches wide, in the alliance color. Each alliance has 8, and robots may not control the other alliance's nectar."],
    ],
  },
  {
    title: "On the field",
    tiles: [
      ["hive", "Hive", "A tall seesaw in the middle of the field, with a cell at each end. There is one for red and one for blue."],
      ["cell", "Cell", "The clear box at each end of a hive. The raised one tilts up to catch balls, and the other one tilts down."],
      ["flower", "Flower", "One of four stands on the field wall. Green pipes hold the balls in a stack. Each starts with 4 pollen, and robots can take pollen out at the bottom. From 1:00 on, both alliances drop balls in at the top."],
      ["garden", "Garden", "A taped strip in a corner of the field, one per alliance. Balls in it at the end score for that alliance, whoever put them there."],
      ["zone", "Loading zone", "The taped box at the wall, one per alliance. Robots park here."],
    ],
  },
  {
    title: "What robots do",
    tiles: [
      ["tip", "Tip", "Robots launch balls into the raised cell until the hive swings over to its other side. Each tip also lets the alliance bring in one more nectar."],
      ["leave", "Leave", "The robot moves off the wall during auto."],
      ["park", "Park", "The robot is at least partly in its own loading zone when auto or the match ends."],
      ["top", "Top nectar", "The alliance with the highest nectar owns the flower. It gets 2 points for every ball in it, whoever put the ball there. Balls that are completely below the middle ring do not count."],
      ["bottom", "Bottom nectar", "The alliance with the lowest nectar in a flower gets 5 points, even if the other alliance owns it."],
      ["pin", "Pin", "A robot blocks an opponent so that it cannot move. The limit is 3 seconds."],
    ],
  },
  {
    title: "Ranking",
    tiles: [
      ["swarm", "Swarm", "Ranking point for enough leave and park points together."],
      ["tips4", "Pollinator 1", "Ranking point for 4 hive tips."],
      ["tips7", "Pollinator 2", "One more ranking point for 7 hive tips."],
      ["podium", "Ranking score", "A team's average ranking points per qualification match."],
      ["surrogate", "Surrogate", "A team that plays an extra qualification match. It does not count for that team's ranking."],
    ],
  },
  {
    title: "People and calls",
    tiles: [
      ["team", "Drive team", "Up to 4 people from one team who run the robot in a match."],
      ["human", "Human player", "The drive team member who handles the balls."],
      ["yellowCard", "Yellow card", "A warning from the head referee."],
      ["redCard", "Red card", "The team is disqualified for that match."],
      ["disabled", "Disabled", "A referee has the robot stopped for the rest of the match."],
    ],
  },
];
