import { Alert, Container, Row, Col } from "react-bootstrap";
import StatsMatch from "../components/StatsMatch";
import PhoneStats from "../components/mobile/PhoneStats";
import { eventCodesOf } from "../components/mobile/HighScoreCard";
import useTeamNames from "../hooks/useTeamNames";
import useIsPhone from "../hooks/useIsPhone";
import _ from "lodash";
import { useState } from "react";
import { useEventData } from "contexts/EventDataContext";
import { isFirstGlobalMode } from "../utils/programConstants";

function StatsPage({
  worldStats,
  eventHighScores: suppliedEventHighScores,
  eventNamesCY,
  districts,
  ftcRegionHighScores,
  ftcLeagueHighScores,
  ftcLeagues,
  frcDistrictHighScores,
}) {
  const { selectedEvent, eventLabel, selectedYear, ftcMode, remapNumberToString } = useEventData();
  const isPhone = useIsPhone();
  const nameOf = useTeamNames(isPhone ? eventCodesOf(worldStats, ftcRegionHighScores, ftcLeagueHighScores, frcDistrictHighScores) : []);
  const firstGlobalMode = isFirstGlobalMode(ftcMode);
  const eventHighScores = !firstGlobalMode ||
    String(suppliedEventHighScores?.year) === String(selectedYear?.value)
    ? suppliedEventHighScores
    : null;
  const eventDistrict = _.filter(districts, {
    value: selectedEvent?.value?.districtCode,
  })[0];
  const hasAnyStats = firstGlobalMode ? eventHighScores :
    worldStats ||
    eventHighScores ||
    ftcRegionHighScores ||
    ftcLeagueHighScores ||
    frcDistrictHighScores;
  const isFTC = !!ftcMode && !firstGlobalMode;
  const hasLeague = !!(isFTC && selectedEvent?.value?.leagueCode);
  const [useLeagueHighScores, setUseLeagueHighScores] = useState(false);
  const ftcRegionLabel = selectedEvent?.value?.regionCode
    ? `Region ${selectedEvent.value.regionCode}`
    : "Region";
  const leagueOption = _.find(ftcLeagues || [], { value: selectedEvent?.value?.leagueCode });
  const ftcLeagueLabel = leagueOption?.label || (selectedEvent?.value?.leagueCode ? `League ${selectedEvent.value.leagueCode}` : "League");
  const ftcRegionOrLeagueScores = hasLeague && useLeagueHighScores ? ftcLeagueHighScores : ftcRegionHighScores;
  const ftcRegionOrLeagueLabel = hasLeague && useLeagueHighScores ? ftcLeagueLabel : ftcRegionLabel;
  const ftcRegionOrLeagueHeaderBg = hasLeague && useLeagueHighScores ? "#eff9ee" : "#fff5ce";

  if (isPhone && selectedEvent && hasAnyStats) {
    const area = isFTC ? ftcRegionOrLeagueScores : frcDistrictHighScores;
    const sections = [
      {
        title: firstGlobalMode ? `FIRST Global ${selectedYear?.value}, all field sets` : "This event",
        highscores: eventHighScores?.highscores,
      },
      !firstGlobalMode && area && {
        title: `${isFTC ? ftcRegionOrLeagueLabel : eventDistrict?.label ?? "District"} ${area.year ?? ""}`.trim(),
        highscores: area.highscores,
        actions: hasLeague && (
          <div className="m-segments" role="group" aria-label="Region or league">
            {[[false, "Region"], [true, "League"]].map(([value, label]) => (
              <button key={label} type="button" aria-pressed={useLeagueHighScores === value} onClick={() => setUseLeagueHighScores(value)}>
                {label}
              </button>
            ))}
          </div>
        ),
      },
      !firstGlobalMode && worldStats && {
        title: `World ${worldStats.year ?? ""}`.trim(),
        highscores: worldStats.highscores,
        prefix: selectedYear?.value,
      },
    ].filter(Boolean);
    const eventName = (name) => {
      const shown = eventNamesCY?.[name] ?? name;
      return shown === eventLabel ? "" : shown;
    };
    return (
      <PhoneStats sections={sections.map((section) => ({ ...section, eventName }))} nameOf={nameOf} remapNumberToString={remapNumberToString} />
    );
  }

  return (
    <Container fluid>
      {!selectedEvent && (
        <div>
          <Alert variant="warning" className="gatool-awaiting-message">
            You need to select an event before you can see anything here.
          </Alert>
        </div>
      )}
      {selectedEvent && !hasAnyStats && (
        <div>
          <Alert variant="warning" className="gatool-awaiting-message">
            <div>
              <img src="loadingIcon.gif" alt="Loading data..." />
            </div>
            Awaiting stats data for {eventLabel}
          </Alert>
        </div>
      )}
      {selectedEvent && hasAnyStats && (
        <Container fluid>
          <Row>
            {/* World High Scores (FRC and FTC use same endpoint: {{apiBase}}/{{season}}/highscores) */}
            {!firstGlobalMode && worldStats && <Col xs={"12"} sm={((selectedEvent?.value?.districtCode && !isFTC) || (isFTC && (ftcRegionHighScores || ftcLeagueHighScores))) ? "4" : "6"}>
              <table className="table table-condensed gatool-highScores-Table gatool-worldHighScores">
                <thead>
                  <tr>
                    <td className={"statsMatchHeader"} style={{ backgroundColor: "#f2dede" }} colSpan={2}>
                      World High Scores {worldStats?.year}
                    </td>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ backgroundColor: "#f2dede" }}>Qualification</td>
                    <td style={{ backgroundColor: "#f2dede" }}>Playoff</td>
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}penaltyFreequal`}
                      matchName={"No penalties in match"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}penaltyFreeplayoff`}
                      matchName={"No penalties in match"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}TBAPenaltyFreequal`}
                      matchName={"No penalties to winner"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}TBAPenaltyFreeplayoff`}
                      matchName={"No penalties to winner"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}offsettingqual`}
                      matchName={"Offsetting penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}offsettingplayoff`}
                      matchName={"Offsetting penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}overallqual`}
                      matchName={"Incl. penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}overallplayoff`}
                      matchName={"Incl. penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}allianceContributionqual`}
                      matchName={"Score minus penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                    <StatsMatch
                      highScores={worldStats?.highscores}
                      matchType={`${selectedYear.value}allianceContributionplayoff`}
                      matchName={"Score minus penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"world"}
                    />
                  </tr>
                </tbody>
              </table>
            </Col>}
            {/* FRC District High Scores */}
            {!firstGlobalMode && selectedEvent?.value?.districtCode && !isFTC && (
              <Col xs={"12"} sm={"4"}>
                <table className="table table-condensed gatool-highScores-Table gatool-districtHighScores">
                  <thead>
                    <tr>
                      <td className={"statsMatchHeader"} colSpan={2} style={{ backgroundColor: "#fff5ce" }}>
                        {eventDistrict?.label} High Scores {frcDistrictHighScores?.year || selectedYear?.value}
                      </td>
                    </tr>
                  </thead>
                  <tbody>
                  <tr>
                    <td style={{ backgroundColor: "#fff5ce" }}>Qualification</td>
                    <td style={{ backgroundColor: "#fff5ce" }}>Playoff</td>
                  </tr>
                    <tr>
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"penaltyFreequal"}
                        matchName={"No penalties in match"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"penaltyFreeplayoff"}
                        matchName={"No penalties in match"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                    </tr>
                    <tr>
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"TBAPenaltyFreequal"}
                        matchName={"No penalties to winner"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"TBAPenaltyFreeplayoff"}
                        matchName={"No penalties to winner"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                    </tr>
                    <tr>
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"offsettingqual"}
                        matchName={"Offsetting penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"offsettingplayoff"}
                        matchName={"Offsetting penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                    </tr>
                    <tr>
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"overallqual"}
                        matchName={"Incl. penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"overallplayoff"}
                        matchName={"Incl. penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                    </tr>
                    <tr>
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"allianceContributionqual"}
                        matchName={"Score minus penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                      <StatsMatch
                        highScores={frcDistrictHighScores?.highscores}
                        matchType={"allianceContributionplayoff"}
                        matchName={"Score minus penalties"}
                        eventNamesCY={eventNamesCY}
                        tableType={"district"}
                      />
                    </tr>
                  </tbody>
                </table>
              </Col>
            )}
            {/* FTC Region / League High Scores */}
            {(ftcRegionHighScores || ftcLeagueHighScores) && isFTC && (
              <Col xs={"12"} sm={"4"}>
                <table className="table table-condensed gatool-highScores-Table gatool-districtHighScores" style={{ tableLayout: "fixed", width: "100%", backgroundColor: ftcRegionOrLeagueHeaderBg }}>
                  <thead>
                    <tr>
                      <td className={"statsMatchHeader"} colSpan={2} style={{ backgroundColor: ftcRegionOrLeagueHeaderBg }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", minHeight: "2rem" }}>
                          <span style={{ flex: "1 1 auto", minWidth: 0 }}>{ftcRegionOrLeagueLabel} High Scores {ftcRegionOrLeagueScores?.year}</span>
                          {hasLeague && (
                            <span style={{ flex: "0 0 auto", minWidth: "11rem" }}>
                              <button
                                type="button"
                                className={`btn btn-sm ${!useLeagueHighScores ? "btn-primary" : "btn-outline-primary"}`}
                                onClick={() => setUseLeagueHighScores(false)}
                              >
                                Region
                              </button>
                              <button
                                type="button"
                                className={`btn btn-sm ms-1 ${useLeagueHighScores ? "btn-primary" : "btn-outline-primary"}`}
                                onClick={() => setUseLeagueHighScores(true)}
                              >
                                League
                              </button>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ backgroundColor: ftcRegionOrLeagueHeaderBg }}>Qualification</td>
                      <td style={{ backgroundColor: ftcRegionOrLeagueHeaderBg }}>Playoff</td>
                    </tr>
                    <tr>
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"penaltyFreequal"} matchName={"No penalties in match"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"penaltyFreeplayoff"} matchName={"No penalties in match"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                    </tr>
                    <tr>
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"TBAPenaltyFreequal"} matchName={"No penalties to winner"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"TBAPenaltyFreeplayoff"} matchName={"No penalties to winner"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                    </tr>
                    <tr>
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"offsettingqual"} matchName={"Offsetting penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"offsettingplayoff"} matchName={"Offsetting penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                    </tr>
                    <tr>
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"overallqual"} matchName={"Incl. penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"overallplayoff"} matchName={"Incl. penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                    </tr>
                    <tr>
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"allianceContributionqual"} matchName={"Score minus penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                      <StatsMatch highScores={ftcRegionOrLeagueScores?.highscores} matchType={"allianceContributionplayoff"} matchName={"Score minus penalties"} eventNamesCY={eventNamesCY} tableType={"district"} backgroundColorOverride={ftcRegionOrLeagueHeaderBg} />
                    </tr>
                  </tbody>
                </table>
              </Col>
            )}
            <Col
              xs={"12"}
              sm={
                firstGlobalMode ? "12" :
                (isFTC && (worldStats || ftcRegionHighScores || ftcLeagueHighScores)) || (!isFTC && selectedEvent?.value?.districtCode && worldStats)
                  ? "4"
                  : worldStats
                  ? "6"
                  : "12"
              }
            >
              <table className="table table-condensed gatool-highScores-Table gatool-eventHighScores">
                <thead>
                  <tr>
                    <td className={"statsMatchHeader"} colSpan={2} style={{ backgroundColor: "#d9edf7" }}>
                      {firstGlobalMode
                        ? `FIRST Global ${selectedYear?.value} High Scores - All Field Sets`
                        : `Event High Scores: ${eventLabel}`}
                    </td>
                  </tr>
                </thead>
                <tbody>
                <tr>
                    <td style={{ backgroundColor: "#d9edf7" }}>Qualification</td>
                    <td style={{ backgroundColor: "#d9edf7" }}>Playoff</td>
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"penaltyFreequal"}
                      matchName={"No penalties in match"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"penaltyFreeplayoff"}
                      matchName={"No penalties in match"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"TBAPenaltyFreequal"}
                      matchName={"No penalties to winner"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"TBAPenaltyFreeplayoff"}
                      matchName={"No penalties to winner"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"offsettingqual"}
                      matchName={"Offsetting penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"offsettingplayoff"}
                      matchName={"Offsetting penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"overallqual"}
                      matchName={"Incl. penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"overallplayoff"}
                      matchName={"Incl. penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                  </tr>
                  <tr>
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"allianceContributionqual"}
                      matchName={"Score minus penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                    <StatsMatch
                      highScores={eventHighScores?.highscores}
                      matchType={"allianceContributionplayoff"}
                      matchName={"Score minus penalties"}
                      eventNamesCY={eventNamesCY}
                      tableType={"event"}
                    />
                  </tr>
                </tbody>
              </table>
            </Col>
          </Row>
          <Row>
             <br />
            <br />
          </Row>
        </Container>
      )}
    </Container>
  );
}

export default StatsPage;
