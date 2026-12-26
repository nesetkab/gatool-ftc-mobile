import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import localforage from "localforage";
import { dadJokes } from "../data/dadJokes";
import DadJokesPage from "./DadJokesPage";

describe("DadJokesPage", () => {
  beforeEach(() => localforage.clear());

  it("steps through the jokes and wraps around", () => {
    render(<DadJokesPage />);
    expect(screen.getByText(dadJokes[0][1])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next joke" }));
    expect(screen.getByText(dadJokes[1][0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText(dadJokes.at(-1)[1])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next joke" }));
    expect(screen.getByText(dadJokes[0][0])).toBeInTheDocument();
  });

  it("has no joke twice", () => {
    expect(new Set(dadJokes.map(([setup]) => setup)).size).toBe(dadJokes.length);
    expect(new Set(dadJokes.map(([, punchline]) => punchline)).size).toBe(dadJokes.length);
  });
});
