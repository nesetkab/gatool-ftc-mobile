import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import {
  Calendar3,
  ArrowsFullscreen,
  CardList,
  EmojiLaughing,
  Eye,
  Flag,
  FullscreenExit,
  Gear,
  Gift,
  HandThumbsUp,
  Megaphone,
  QuestionOctagon,
  SortNumericDown,
  Speedometer,
  ThreeDots,
  Trophy,
  WifiOff,
} from "react-bootstrap-icons";
import AuthWidget from "../AuthWidget";
import { canFocus, usePhoneView } from "../../contexts/PhoneViewContext";
import { isFtcLayout } from "../../utils/programConstants";
import BottomNavigation from "../BottomNavigation";

const views = [
  { value: "intro", label: "Intro" },
  { value: "glance", label: "Glance" },
];

function ViewControls({ pathname, ftcMode }) {
  const { announceView, setAnnounceView, focus, setFocus } = usePhoneView();
  const FocusIcon = focus ? FullscreenExit : ArrowsFullscreen;
  return (
    <>
      {pathname === "/announce" && isFtcLayout(ftcMode) && (
        <div className="m-segments m-header-view" role="group" aria-label="Announce view">
          {views.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={announceView === value}
              onClick={() => setAnnounceView(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className="m-header-focus"
        aria-label="Focus mode"
        aria-pressed={focus}
        onClick={() => setFocus(!focus)}
      >
        <FocusIcon aria-hidden="true" />
      </button>
    </>
  );
}

const statusWords = { stale: "partly loaded", notready: "not loaded" };

function StatusDot({ state }) {
  if (!statusWords[state]) return null;
  return (
    <span className={`m-dot m-dot--${state}`}>
      <span className="visually-hidden">{statusWords[state]}</span>
    </span>
  );
}

/**
 * Phone replacement for the 11 icon top bar: a slim header with the event name,
 * four tabs in thumb reach, and a More sheet for the rest.
 *
 * @param {object} props.ready Tab states already worked out by MainNavigation.
 */
export default function PhoneNavigation({
  selectedEvent,
  playoffs,
  ready,
  isOnline,
  hasNews,
  ftcMode,
  onHelp,
  ...authProps
}) {
  const { pathname } = useLocation();
  const { focus } = usePhoneView();
  const [showMore, setShowMore] = useState(false);
  const closeMore = () => setShowMore(false);

  const tabs = [
    { to: "/announce", label: "Announce", Icon: Megaphone, state: ready.announce },
    { to: "/cheatsheet", label: "Cheat sheet", Icon: Eye },
    { to: "/schedule", label: "Schedule", Icon: Calendar3, state: ready.schedule },
    { to: "/ranks", label: "Ranks", Icon: SortNumericDown, state: ready.ranks },
  ];
  const more = [
    { to: "/", label: "Setup", Icon: Gear },
    { to: "/teamdata", label: "Teams", Icon: CardList, state: ready.teams },
    {
      to: "/allianceselection",
      label: playoffs ? "Playoffs" : "Alliance selection",
      Icon: HandThumbsUp,
      state: ready.alliances,
    },
    { to: "/awards", label: "Awards", Icon: Trophy, state: ready.teams },
    { to: "/stats", label: "Stats", Icon: Flag, state: ready.stats },
    { to: "/playbyplay", label: "Play-by-play", Icon: Speedometer, state: ready.announce },
    { to: "/emcee", label: "Emcee numbers", Icon: Gift },
    { to: "/jokes", label: "Dad jokes", Icon: EmojiLaughing },
  ];
  const activeMore = more.find((page) => page.to === pathname);
  const pageName =
    activeMore?.label ??
    tabs.find((tab) => tab.to === pathname)?.label;
  // Nothing is loaded before an event is picked, so warning dots would be noise.
  const stateOf = (page) => (selectedEvent ? page.state : null);

  return (
    <>
      <div className="m-header">
        <Link to="/" className="m-header-event" aria-label="Change event">
          <span className="m-header-page">{pageName}</span>
          <span className="m-header-name">
            {selectedEvent?.value?.name ?? "Choose an event"}
          </span>
        </Link>
        {!isOnline && <WifiOff className="m-header-offline" title="Offline" />}
        {!focus && <AuthWidget {...authProps} />}
        {selectedEvent && canFocus(pathname) && (
          <ViewControls pathname={pathname} ftcMode={ftcMode} />
        )}
      </div>

      <nav className="m-tabbar" aria-label="Main">
        {tabs.map(({ to, label, Icon, ...page }) => (
          <NavLink key={to} to={to} className="m-tab" onClick={closeMore}>
            <span className="m-tab-icon">
              <Icon aria-hidden="true" />
              <StatusDot state={stateOf(page)} />
            </span>
            {label}
          </NavLink>
        ))}
        <button
          type="button"
          className={`m-tab${activeMore ? " active" : ""}`}
          aria-expanded={showMore}
          onClick={() => setShowMore((open) => !open)}
        >
          <span className="m-tab-icon">
            <ThreeDots aria-hidden="true" />
            {hasNews && (
              <span className="m-dot m-dot--news">
                <span className="visually-hidden">New message on Setup</span>
              </span>
            )}
          </span>
          More
        </button>
      </nav>

      <Offcanvas
        show={showMore}
        onHide={closeMore}
        placement="bottom"
        className="m-sheet"
        aria-label="More pages"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>More</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="m-sheet-grid">
            {more.map(({ to, label, Icon, ...page }) => (
              <NavLink key={to} to={to} end className="m-sheet-link" onClick={closeMore}>
                <span className="m-tab-icon">
                  <Icon aria-hidden="true" />
                  <StatusDot state={stateOf(page)} />
                </span>
                {label}
              </NavLink>
            ))}
            <button
              type="button"
              className="m-sheet-link"
              onClick={() => {
                closeMore();
                onHelp();
              }}
            >
              <span className="m-tab-icon">
                <QuestionOctagon aria-hidden="true" />
              </span>
              Help
            </button>
          </div>
          <BottomNavigation ftcMode={ftcMode} inline />
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
