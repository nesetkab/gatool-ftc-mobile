import { useState, useEffect } from 'react';
import moment from 'moment/moment';
import { Col } from 'react-bootstrap';
import { useInterval } from 'react-interval-hook';
import { useSettings } from "../contexts/SettingsContext";
import { matchDelay } from "../utils/matchDelay";

const MatchClock = ({ matchDetails }) => {
    const { timeFormat } = useSettings();
    const [currentTime, setCurrentTime] = useState(moment());

    const { start, stop } = useInterval(
        () => {
            setCurrentTime(moment());
        },
        1000,
        {
            autoStart: true,
            immediate: false,
            selfCorrecting: true,
            onFinish: () => {
                console.log('Event refresh stopped at Match Clock level.');
            },
        }
    )

    // Automatically updates the curent time. Checks every second if active.
    useEffect(() => {
        if (matchDetails) {
            start()
        } else { stop() }
    }, [matchDetails, start, stop]);

    //display the delay on the Announce Screen if we have a schedule
    const { minutes, level } = matchDelay(matchDetails, currentTime);
    const timeDifference = minutes ?? 0;
    const delayClass = `alert-${level}`;
    return (
        <Col xs={"2"} lg={"2"} className={`matchClock ${delayClass}`}>
            <div className="matchClock-current"><b>{moment(currentTime).format(timeFormat.value)}</b></div>
            {matchDetails?.actualStartTime && (
                <div className="matchClock-actual">
                    <span className="matchClock-label">Actual match time:</span>
                    <br className="matchClock-label-break" />
                    {moment(matchDetails?.actualStartTime).format("MMM Do, " + timeFormat.value)}
                </div>
            )}
            {!matchDetails?.actualStartTime && matchDetails?.startTime && <div><h5><b>{Math.abs(timeDifference)} minutes {timeDifference <= 0 ? "ahead" : "behind"}</b></h5></div>}
            {!matchDetails?.actualStartTime && !matchDetails?.startTime && <div><h5><b>Unscheduled</b></h5></div>}
        </Col>
    );
};

export default MatchClock;