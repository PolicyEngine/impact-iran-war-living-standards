/**
 * The note under gross outlay (#64): five policies pay a set amount, so their
 * outlay is the same in every scenario. Without the note that reads as a bug.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PolicyTab from "./PolicyTab";
import data from "../../public/data/iran_impact_results.json";
import { POLICY_KEYS, POLICY_LABELS } from "../lib/dataHelpers";

const NOTE = "The same in every scenario";
const scenarios = Object.values(data.policy_responses);
const published = POLICY_KEYS.filter((key) => scenarios.every((s) => s[key]));

function sameInEveryScenario(key) {
  return new Set(scenarios.map((s) => s[key].gross_outlay_bn)).size === 1;
}

describe("gross outlay note", () => {
  it("covers both kinds of policy", () => {
    expect(published.filter(sameInEveryScenario)).toHaveLength(5);
    expect(published.length).toBeGreaterThan(5);
  });

  it.each(published)("shows for %s only if its published outlay never changes", (key) => {
    const { container, unmount } = render(<PolicyTab data={data} />);
    fireEvent.click(screen.getByRole("button", { name: POLICY_LABELS[key] }));
    expect(container.textContent.includes(NOTE)).toBe(sameInEveryScenario(key));
    unmount();
  });
});
