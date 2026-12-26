import { Container } from "react-bootstrap";
import { useEventData } from "contexts/EventDataContext";
import CheatSheetFtc, { GameTerms } from "../components/CheatSheetFtc";
import useIsPhone from "../hooks/useIsPhone";

function CheatsheetPage() {
  const { ftcMode } = useEventData();
  const isPhone = useIsPhone();

  function downloadPDF(filePath) {
    // Use fetch + blob and trigger a native download via hidden <a> element.
    // This works reliably on Firefox iOS and other browsers.
    fetch(filePath)
      .then((res) => {
        if (!res.ok)
          throw new Error(`Network response was not ok: ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        const fileName = filePath.split("/").pop();
        const url = URL.createObjectURL(blob);

        // Create a hidden anchor element and trigger a click to download
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.target = "_blank"; // Ensure PWA home screen mode downloads instead of opening fullscreen
        link.style.display = "none";
        document.body.appendChild(link);

        // Trigger the download
        link.click();

        // Clean up
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      })
      .catch((err) => {
        // Fallback: open the original file path in a new tab (server-served PDF)
        console.error("downloadPDF error:", err);
        try {
          window.open(filePath, "_blank");
        } catch (e) {
          // As a last resort set location
          window.location.href = filePath;
        }
      });
  }

  return (
    <Container fluid>
      {ftcMode && ftcMode.value === "FIRSTGlobal" && (
        <>
          <img
            src="/cheatsheet/IGNITING_INNOVATION_Cheat_Sheet_10062026.png"
            width="100%"
            alt="Cheatsheet"
          ></img>
          <div>
            <h3>
              You can <br />
              <span
                className="gatool-tap-link"
                onClick={() => {
                  downloadPDF(
                    "/cheatsheet/IGNITING_INNOVATION_Cheat_Sheet_10062026.pdf",
                  );
                }}
              >
                Download the Cheat Sheet
              </span>{" "}
              here.
            </h3>
            <p>
              <br />
            </p>
          </div>
        </>
      )}
      {ftcMode && ftcMode.value !== "FIRSTGlobal" && (
        <>
          {isPhone ? (
            <CheatSheetFtc onDownload={() => downloadPDF("/cheatsheet/biobuzz_cheat_sheet_10132026.pdf")} />
          ) : (
            <>
              <img
                src="/cheatsheet/biobuzz_cheat_sheet_10132026.png"
                width="100%"
                alt="Cheatsheet"
              />
              <GameTerms />
            </>
          )}
          {!isPhone && <div>
            <h3>
              You can <br />
              <span
                className="gatool-tap-link"
                onClick={() => {
                  downloadPDF("/cheatsheet/biobuzz_cheat_sheet_10132026.pdf");
                }}
              >
                Download the Cheat Sheet
              </span>{" "}
              here.
            </h3>
            <p>
              <br />
            </p>
          </div>}
        </>
      )}
      {!ftcMode && (
        <>
          <img
            src="/cheatsheet/rebuilt-cheat-sheet-04222026.png"
            width="100%"
            alt="Cheatsheet"
          ></img>
          <div>
            <h3>
              You can <br />
              <span
                className="gatool-tap-link"
                onClick={() => {
                  downloadPDF("/cheatsheet/rebuilt-cheat-sheet-04222026.pdf");
                }}
              >
                Download the Cheat Sheet
              </span>{" "}
              here.
            </h3>
            <p>
              <br />
            </p>
          </div>

          <div>
            <h3>
              Here is a very useful one-sheet show flow for Alliance Selection
              and how skipping works, provided by FIRST.
              <br />
              <span
                className="gatool-tap-link"
                onClick={() => {
                  downloadPDF(
                    "/cheatsheet/alliance-selection-process-cheat-sheet.pdf",
                  );
                }}
              >
                Download PDF.
              </span>
            </h3>
            <p>
              <br />
            </p>
          </div>
          <div>
            <h3>
              Here is a very useful one-sheet show flow for the playoffs,
              provided by Matt Bisson.
              <br />
              <span
                className="gatool-tap-link"
                onClick={() => {
                  downloadPDF(
                    "/cheatsheet/2026_Run_of_Show_Playoffs_Awards.pdf",
                  );
                }}
              >
                Download PDF.
              </span>
            </h3>
            <p>
              <br />
            </p>
          </div>
        </>
      )}
      <div>
        <br />
      </div>
    </Container>
  );
}

export default CheatsheetPage;
