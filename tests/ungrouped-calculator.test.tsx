import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UngroupedCalculator } from "@/components/ungrouped-calculator";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function getSummaryCard(label: string) {
  const card = screen
    .getAllByRole("article")
    .find((summaryCard) => within(summaryCard).queryByText(label));

  if (!card) {
    throw new Error(`Could not find summary card: ${label}`);
  }

  return within(card);
}

describe("UngroupedCalculator", () => {
  it("loads the example, calculates summaries, and focuses the result heading", async () => {
    const user = userEvent.setup();
    render(<UngroupedCalculator />);

    const valuesInput = screen.getByLabelText("Values");

    await user.click(screen.getByRole("button", { name: "Use example" }));

    expect(valuesInput).toHaveValue("4, 7, 7, 9, 13");
    expect(screen.getByRole("status")).toHaveTextContent("Example values loaded");

    await user.click(screen.getByRole("button", { name: "Calculate" }));

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Calculated summary" })).toHaveFocus(),
    );
    expect(getSummaryCard("Count").getByText("5")).toBeVisible();
    expect(getSummaryCard("Mean").getByText("8")).toBeVisible();
    expect(getSummaryCard("Median").getByText("7")).toBeVisible();
    expect(getSummaryCard("Mode").getByText("7")).toBeVisible();
    expect(getSummaryCard("Population variance").getByText("8.8")).toBeVisible();
    expect(screen.getByRole("button", { name: "Mean" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Add every value, then divide by how many values there are.")).toBeVisible();
  });

  it("switches variance type and selected explanation", async () => {
    const user = userEvent.setup();
    render(<UngroupedCalculator />);

    await user.type(screen.getByLabelText("Values"), "4, 7, 7, 9, 13");
    await user.click(screen.getByRole("radio", { name: /Sample/ }));
    await user.click(screen.getByRole("button", { name: "Calculate" }));

    expect(getSummaryCard("Sample variance").getByText("11")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Variance" }));

    expect(screen.getByRole("button", { name: "Variance" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Find the sample variance")).toBeVisible();
    expect(screen.getAllByText(/n − 1/).length).toBeGreaterThan(1);
  });

  it("shows validation errors and returns focus to the invalid field", async () => {
    const user = userEvent.setup();
    render(<UngroupedCalculator />);

    const valuesInput = screen.getByLabelText("Values");

    await user.type(valuesInput, "1,, nope, 2");
    await user.click(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Fix the input before calculating");
    expect(screen.getByText(/extra comma/)).toBeVisible();
    expect(screen.getByText(/not a valid number/)).toBeVisible();
    await waitFor(() => expect(valuesInput).toHaveFocus());
  });

  it("copies the current results and exports CSV", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const createObjectUrl = vi.fn(() => "blob:ungrouped-statistics");
    const revokeObjectUrl = vi.fn();
    const clickAnchor = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectUrl,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectUrl,
    });

    render(<UngroupedCalculator />);

    await user.type(screen.getByLabelText("Values"), "1 2 3 4");
    await user.click(screen.getByRole("button", { name: "Calculate" }));
    await user.click(screen.getByRole("button", { name: "Median" }));
    await user.click(screen.getByRole("button", { name: "Copy results" }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Median"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("median = 2.5"));
    expect(screen.getByRole("status")).toHaveTextContent("Copied the current results");

    await user.click(screen.getByRole("button", { name: "Download CSV" }));

    expect(createObjectUrl).toHaveBeenCalledWith(expect.any(Blob));
    expect(clickAnchor).toHaveBeenCalled();
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:ungrouped-statistics");
    expect(screen.getByRole("status")).toHaveTextContent("CSV export prepared");
  });

  it("resets the input and result state", async () => {
    const user = userEvent.setup();
    render(<UngroupedCalculator />);

    const valuesInput = screen.getByLabelText("Values");

    await user.type(valuesInput, "1, 2, 3");
    await user.click(screen.getByRole("button", { name: "Calculate" }));
    expect(screen.getByRole("heading", { name: "Calculated summary" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Reset" }));

    expect(valuesInput).toHaveValue("");
    expect(screen.getByRole("heading", { name: "No calculation yet" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Calculator reset");
  });
});
