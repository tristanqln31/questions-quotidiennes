import { afterEach, describe, expect, test } from "bun:test";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { QuestionCard } from "./questions";

afterEach(() => {
  cleanup();
});

describe("QuestionCard", () => {
  test("reveals and hides the answer on request", () => {
    render(
      <QuestionCard
        item={{
          question: "Combien de kebabs peut-on faire ?",
          answer: "4 kebabs",
          explanation: "Par décomposition en facteurs premiers.",
        }}
        index={0}
      />
    );

    expect(screen.queryByText("4 kebabs")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Voir la réponse" }));

    expect(screen.getByText("4 kebabs")).toBeTruthy();
    expect(
      screen.getByText("Par décomposition en facteurs premiers.")
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Masquer la réponse" }));

    expect(screen.queryByText("4 kebabs")).toBeNull();
  });
});
