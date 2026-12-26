import { dadJokes } from "../data/dadJokes";
import { usePersistentState } from "../hooks/UsePersistentState";

/** One joke at a time, big enough to read off a phone while holding a mic. */
function DadJokesPage() {
  // Remembered, so a reload in the middle of an event does not repeat a joke.
  const [place, setPlace] = usePersistentState("setting:dadJoke", 0);
  const count = dadJokes.length;
  const index = (place ?? 0) % count;
  const [setup, punchline] = dadJokes[index];
  const step = (by) => setPlace((index + by + count) % count);

  return (
    <div className="m-joke">
      <div className="m-joke-text" aria-live="polite">
        <p key={setup} className="m-joke-setup">{setup}</p>
        <p key={punchline} className="m-joke-punchline">{punchline}</p>
      </div>
      <p className="m-joke-count">
        {index + 1} of {count}
      </p>
      <div className="m-joke-buttons">
        <button type="button" className="m-button" onClick={() => step(-1)}>
          Back
        </button>
        <button type="button" className="m-button m-joke-next" onClick={() => step(1)}>
          Next joke
        </button>
      </div>
    </div>
  );
}

export default DadJokesPage;
