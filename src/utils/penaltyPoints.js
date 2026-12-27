/**
 * How many points of an alliance's final score came from penalties. Null when
 * the match does not say. FTC lists the points an alliance gave away, so its
 * own points are on the other side. FRC lists the points it got.
 */
export function penaltyPointsOf(match, alliance, givenAway) {
  const red = (alliance === "Red") !== givenAway;
  const points = red ? match?.scoreRedFoul : match?.scoreBlueFoul;
  return points == null ? null : Number(points);
}
