import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollContainerContext } from "../../contextProviders/ScrollContainerContext";
import { PhoneViewProvider } from "../../contexts/PhoneViewContext";
import MatchTimer from "./MatchTimer";

const openTeam = vi.fn();

function Page({ match = "Qualification 1" }) {
  const main = useRef(null);
  const [matchTimer, setMatchTimer] = useState(null);
  return (
    <ScrollContainerContext.Provider value={main}>
      <PhoneViewProvider value={{ matchTimer, setMatchTimer }}>
        <main ref={main}>
          <MatchTimer match={match} />
          <button onClick={openTeam}>Team</button>
          <select aria-label="Jump to match" />
        </main>
      </PhoneViewProvider>
    </ScrollContainerContext.Provider>
  );
}

// jsdom has no PointerEvent, so the fields go on a plain event.
const pointer = (type, target, x = 0) =>
  act(() => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { isPrimary: true, button: 0, clientX: x, clientY: 0 });
    target.dispatchEvent(event);
  });
const wait = (ms) => act(() => vi.advanceTimersByTime(ms));
const clock = () => screen.queryByRole("timer")?.textContent;
const hold = (target) => {
  pointer("pointerdown", target);
  wait(1000);
};

beforeEach(() => {
  vi.useFakeTimers();
  openTeam.mockClear();
});
afterEach(() => vi.useRealTimers());

describe("MatchTimer", () => {
  it("starts when the finger lets go, not before", () => {
    render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    hold(team);
    expect(screen.getByText("Let go to start")).toBeInTheDocument();
    wait(5000);
    expect(clock()).toBeUndefined();
    pointer("pointerup", team);
    expect(screen.queryByText("Let go to start")).not.toBeInTheDocument();
    expect(clock()).toBe("2:30");
    wait(30_000);
    expect(clock()).toBe("0:08");
    expect(screen.getByText("Transition")).toBeInTheDocument();
    wait(8000);
    expect(clock()).toBe("2:00");
    wait(120_000);
    expect(clock()).toBe("0:00");
  });

  it("does not open the team that was held", () => {
    render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    hold(team);
    pointer("pointerup", team);
    fireEvent.click(team);
    expect(openTeam).not.toHaveBeenCalled();
    pointer("pointerdown", team);
    pointer("pointerup", team);
    fireEvent.click(team);
    expect(openTeam).toHaveBeenCalledOnce();
  });

  it("ignores a tap, a scroll, and the match picker", () => {
    render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    pointer("pointerdown", team);
    wait(200);
    pointer("pointerup", team);
    pointer("pointerdown", team);
    pointer("pointermove", team, 40);
    wait(1000);
    pointer("pointerup", team, 40);
    hold(screen.getByLabelText("Jump to match"));
    pointer("pointerup", screen.getByLabelText("Jump to match"));
    expect(clock()).toBeUndefined();
  });

  it("waits for the finger when the browser takes the touch over", () => {
    render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    hold(team);
    pointer("pointercancel", team);
    expect(screen.getByText("Let go to start")).toBeInTheDocument();
    pointer("touchend", team);
    expect(clock()).toBe("2:30");
  });

  it("asks before it stops, and a hold cannot restart a running match", () => {
    render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    hold(team);
    pointer("pointerup", team);
    wait(10_000);
    hold(team);
    pointer("pointerup", team);
    expect(clock()).toBe("2:19");
    fireEvent.click(screen.getByRole("button", { name: "Stop the timer" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep going" }));
    expect(clock()).toBe("2:19");
    fireEvent.click(screen.getByRole("button", { name: "Stop the timer" }));
    fireEvent.click(screen.getByRole("button", { name: "Stop the timer" }));
    expect(clock()).toBeUndefined();
  });

  it("clears a finished match when the next one is up", () => {
    const { rerender } = render(<Page />);
    const team = screen.getByRole("button", { name: "Team" });
    hold(team);
    pointer("pointerup", team);
    wait(100_000);
    rerender(<Page match="Qualification 2" />);
    expect(clock()).toBe("0:58");
    wait(60_000);
    expect(clock()).toBeUndefined();
    expect(screen.getByText("Hold the screen, let go to start")).toBeInTheDocument();
  });
});
