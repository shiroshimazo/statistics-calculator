import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import GroupedDataPage from "@/app/grouped-data/page";
import Home from "@/app/page";
import UngroupedDataPage from "@/app/ungrouped-data/page";

afterEach(cleanup);

describe("application routes", () => {
  it("links the overview to both calculator routes", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Understand the answer, not just the number.",
    );
    expect(screen.getByRole("link", { name: "Ungrouped data" })).toHaveAttribute(
      "href",
      "/ungrouped-data",
    );
    expect(screen.getByRole("link", { name: "Grouped data" })).toHaveAttribute(
      "href",
      "/grouped-data",
    );
  });

  it("renders the ungrouped route introduction", () => {
    render(<UngroupedDataPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Ungrouped data" })).toBeVisible();
    expect(screen.getByText("4, 7, 7, 9, 13")).toBeVisible();
  });

  it("renders the grouped route introduction", () => {
    render(<GroupedDataPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Grouped data" })).toBeVisible();
    expect(screen.getByText(/0–10: 3/)).toBeVisible();
  });
});
