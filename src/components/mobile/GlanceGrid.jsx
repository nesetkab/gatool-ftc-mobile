import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowsAngleContract } from "react-bootstrap-icons";
import TeamNumber from "../TeamNumber";
import { AnnounceCard } from "./AnnounceCards";
import TeamStats from "./TeamStats";
import { ScrollContainerContext } from "../../contextProviders/ScrollContainerContext";
import { teamField } from "../../utils/teamFacts";

const MIN_HEIGHT = 200;

/** Fills whatever is left between the match header and the bars. */
function useRemainingHeight(gridRef) {
  const scroller = useContext(ScrollContainerContext);
  const [height, setHeight] = useState(null);

  useLayoutEffect(() => {
    const main = scroller?.current;
    const grid = gridRef.current;
    if (!main || !grid || typeof ResizeObserver === "undefined") return undefined;
    const measure = () => {
      const top =
        grid.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
      const matchBar = document.querySelector(".m-matchbar")?.offsetHeight ?? 0;
      setHeight(Math.max(MIN_HEIGHT, Math.floor(main.clientHeight - top - matchBar - 8)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    // Its height changes when the match title wraps or a score posts.
    observer.observe(grid.parentElement);
    return () => observer.disconnect();
  }, [scroller, gridRef]);

  return height;
}

const seasonOf = (EPA, team) =>
  EPA?.find?.((row) => row.teamNumber === team.teamNumber)?.epa;

/** Left alliance first, for the one-row layout of a phone on its side. */
function lanesOf(stations) {
  const left = stations[0]?.slice(0, -1);
  return [...stations].sort((a, b) => b.startsWith(left) - a.startsWith(left));
}

/**
 * All robots of a match at once: number, name, robot. Tap one and it grows into
 * the full card while the others wait in a row below.
 */
export default function GlanceGrid({ displayOrder, teamDetails, EPA, ...cardProps }) {
  const gridRef = useRef(null);
  const closeRef = useRef(null);
  const [open, setOpen] = useState(null);
  const height = useRemainingHeight(gridRef);
  const scroller = useContext(ScrollContainerContext);

  // A long intro can leave the page scrolled down. Start at the top.
  useEffect(() => {
    scroller?.current?.scrollTo?.(0, 0);
  }, [scroller]);

  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  const hasThirdRobot = ["Red3", "Blue3"].some((station) => teamDetails[station]?.teamNumber);
  const stations = displayOrder.filter((station) => !station.endsWith("3") || hasThirdRobot);
  const lanes = lanesOf(stations);
  const waiting = stations.filter((station) => station !== open);

  return (
    <div
      ref={gridRef}
      className={`m-glance${open ? " m-glance--open" : ""}`}
      style={{ height, "--count": stations.length, "--rows": stations.length / 2 }}
    >
      {stations.map((station, index) => {
        const team = teamDetails[station];
        const color = station.startsWith("Red") ? "red" : "blue";
        const isOpen = station === open;
        const place = {
          "--col": index % 2,
          "--row": Math.floor(index / 2),
          "--lane": lanes.indexOf(station),
          "--slot": waiting.indexOf(station),
        };
        const className = `m-tile m-tile--${color}${isOpen ? " m-tile--open" : ""}`;
        if (!(team?.teamNumber > 0)) {
          return (
            <div key={station} className={className} style={place}>
              <span className="m-tile-face">TBD</span>
            </div>
          );
        }
        return (
          <div key={station} className={className} style={place}>
            {isOpen ? (
              <AnnounceCard
                color={color}
                team={team}
                {...cardProps}
                action={
                  <button
                    ref={closeRef}
                    type="button"
                    className="m-tile-close"
                    aria-label="Show all teams"
                    onClick={() => setOpen(null)}
                  >
                    <ArrowsAngleContract aria-hidden="true" />
                  </button>
                }
              >
                {cardProps.showRank && <TeamStats team={{ ...team, epa: seasonOf(EPA, team) }} />}
              </AnnounceCard>
            ) : (
              <button type="button" className="m-tile-face" onClick={() => setOpen(station)}>
                <span className="m-tile-number">
                  <TeamNumber
                    teamNumber={team.teamNumber}
                    remapNumberToString={cardProps.remapNumberToString}
                  />
                </span>
                <span className="m-tile-name">{teamField(team, "nameShort")}</span>
                {!open && teamField(team, "robotName") && (
                  <span className="m-tile-robot">{teamField(team, "robotName")}</span>
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
