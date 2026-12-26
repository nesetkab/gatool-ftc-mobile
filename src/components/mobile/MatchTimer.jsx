import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XLg } from "react-bootstrap-icons";
import { ScrollContainerContext } from "../../contextProviders/ScrollContainerContext";
import { usePhoneView } from "../../contexts/PhoneViewContext";
import useMatchTimer from "../../hooks/useMatchTimer";
import { MARKS, MATCH_LENGTH } from "../../utils/matchTimer";

const HOLD_MS = 400;
// A finger is never perfectly still.
const DRIFT_PX = 12;
const GO_MS = 400;
// These beats get called out loud.
const callsOut = ({ phase, clock }) =>
  phase === "transition" || (phase === "last" && Number(clock.slice(2)) <= 10);
const notHere = ".m-matchbar, select, input, textarea, a";

/**
 * Hold anywhere on the page, let go to start. A short tap or a scroll still does
 * what it always did.
 */
function useHold(active, onLetGo) {
  const scroller = useContext(ScrollContainerContext);
  // Where the finger is, or null.
  const [held, setHeld] = useState(null);
  const letGo = useRef(onLetGo);
  useEffect(() => {
    letGo.current = onLetGo;
  });

  useEffect(() => {
    const area = scroller?.current;
    if (!active || !area) return undefined;
    let press = null;
    let ready = false;
    let swallowClick = false;

    const cancel = () => {
      clearTimeout(press?.timer);
      press = null;
      ready = false;
      setHeld(null);
    };
    const down = (event) => {
      swallowClick = false;
      if (!event.isPrimary || event.button > 0 || event.target.closest(notHere)) return;
      clearTimeout(press?.timer);
      press = {
        x: event.clientX,
        y: event.clientY,
        timer: setTimeout(() => {
          ready = true;
          setHeld({ "--x": `${event.clientX}px`, "--y": `${event.clientY}px` });
          navigator.vibrate?.(30);
        }, HOLD_MS),
      };
    };
    const move = (event) => {
      if (!press || ready || !event.isPrimary) return;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > DRIFT_PX) cancel();
    };
    const up = (event) => {
      if (!press || !event.isPrimary) return;
      const start = ready;
      cancel();
      if (!start) return;
      swallowClick = true;
      letGo.current();
    };
    // Safari can take a touch over for itself. The finger is still down then, so
    // a hold that already counts waits for touchend.
    const taken = () => ready || cancel();
    const touchUp = () => up({ isPrimary: true });
    // Once the hold counts, the page may not scroll or swipe to another match.
    const pin = (event) => {
      if (!ready) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const click = (event) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const menu = (event) => press && event.preventDefault();

    area.addEventListener("pointerdown", down);
    area.addEventListener("touchmove", pin, { capture: true, passive: false });
    area.addEventListener("click", click, true);
    area.addEventListener("contextmenu", menu);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", taken);
    window.addEventListener("touchend", touchUp);
    window.addEventListener("touchcancel", cancel);
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("touchmove", pin, { capture: true });
      // The click after the last hold still has to be swallowed.
      setTimeout(() => area.removeEventListener("click", click, true), 400);
      area.removeEventListener("contextmenu", menu);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", taken);
      window.removeEventListener("touchend", touchUp);
      window.removeEventListener("touchcancel", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, [active, scroller]);

  return held;
}

/** Match clock on Announce. It starts when the finger comes off the screen. */
export default function MatchTimer({ match }) {
  const { setMatchTimer } = usePhoneView();
  const now = useMatchTimer(match);
  const running = Boolean(now) && now.phase !== "over";
  const [asking, setAsking] = useState(false);
  const [going, setGoing] = useState(false);
  useEffect(() => {
    if (!going) return undefined;
    const timer = setTimeout(() => setGoing(false), GO_MS);
    return () => clearTimeout(timer);
  }, [going]);
  const start = () => {
    setAsking(false);
    setGoing(true);
    setMatchTimer({ startedAt: Date.now(), match });
  };
  const stop = () => {
    setAsking(false);
    setMatchTimer(null);
  };
  const held = useHold(!running, start);

  if (asking && running) {
    return (
      <div className="m-countdown-band m-countdown-band--stay">
      <div className="m-countdown m-countdown--ask">
        <button type="button" className="m-button" onClick={() => setAsking(false)}>
          Keep going
        </button>
        <button type="button" className="m-button m-countdown-stop" onClick={stop}>
          Stop the timer
        </button>
      </div>
      </div>
    );
  }

  return (
    <>
      <div className={`m-countdown-band${running ? " m-countdown-band--stay" : ""}`}>
      {now ? (
        <div className={`m-countdown m-countdown--${now.phase}`}>
          {/* A new key plays the pop again. */}
          <b key={callsOut(now) ? now.clock : now.phase} className="m-countdown-clock" role="timer">
            {now.clock}
          </b>
          <span key={now.label} className="m-countdown-label">{now.label}</span>
          <button
            type="button"
            className="m-countdown-close"
            aria-label={running ? "Stop the timer" : "Clear the timer"}
            onClick={() => (running ? setAsking(true) : stop())}
          >
            <XLg aria-hidden="true" />
          </button>
          <span className="m-countdown-bar" aria-hidden="true">
            <i style={{ width: `${now.done * 100}%` }} />
            {MARKS.map((mark) => (
              <em key={mark} style={{ left: `${(mark / MATCH_LENGTH) * 100}%` }} />
            ))}
          </span>
        </div>
      ) : (
        // A finger has to hold. A keyboard or a screen reader can just press it.
        <button
          type="button"
          className="m-countdown m-countdown--idle"
          onClick={(event) => event.detail === 0 && start()}
        >
          <b className="m-countdown-clock">2:30</b>
          <span className="m-countdown-label">Hold the screen, let go to start</span>
        </button>
      )}
      </div>
      {(held || going) &&
        createPortal(
          held ? (
            <div key="held" className="m-armed" role="status" style={held}>
              <b>2:30</b>
              <span>Let go to start</span>
            </div>
          ) : (
            <div key="go" className="m-armed m-armed--go" aria-hidden="true">
              <b>Go!</b>
            </div>
          ),
          document.body
        )}
    </>
  );
}
