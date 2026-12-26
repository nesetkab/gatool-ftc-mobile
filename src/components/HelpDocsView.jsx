import HelpLiveWiki from "./HelpLiveWiki";
import { useHelpLiveWiki } from "../utils/helpDocsUrl";
import bundledHelpHtml from "../generated/helpDocsHtml";

// The help is a page of its own, so it does not see the theme.
const themed = (html, dark) =>
  html.replace(
    "</style>",
    `@media (max-width: 900px) { nav { padding: 0 0 12px; background: none; } main { padding: 14px 0; } }
    ${dark ? `body { color: #dee2e6; background: #191c21; }
    nav, pre, code { background: #1f232a; border-color: #2c313a; }
    nav, section { border-color: #2c313a; }
    a, nav a { color: #7fb4f5; }
    .source { color: #a7b0bd; }
    @media (max-width: 900px) { nav { background: none; } }` : ""}
    </style>`
  );

/**
 * Bundled static HTML (default) or live wiki fetch when REACT_APP_HELP_LIVE_WIKI=true.
 * Help HTML is embedded in the bundle (not loaded via iframe src URL) so it still works
 * when production serves only the SPA shell for unknown paths (e.g. /help-docs.html → index.html).
 */
export default function HelpDocsView({ embedded }) {
  const live = useHelpLiveWiki();
  const dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
  const height = embedded ? "100%" : "90vh";

  if (live) {
    return (
      <div style={{ height, minHeight: 320, overflow: "auto" }}>
        <HelpLiveWiki />
      </div>
    );
  }

  return (
    <iframe
      width="100%"
      height={height}
      style={{ border: 0, minHeight: embedded ? 320 : undefined, display: "block" }}
      srcDoc={themed(bundledHelpHtml, dark)}
      title="Help"
    />
  );
}
