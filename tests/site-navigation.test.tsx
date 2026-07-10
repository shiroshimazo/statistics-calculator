import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteNavigation } from "@/components/site-navigation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/grouped-data",
}));

afterEach(cleanup);

describe("site navigation", () => {
  it("opens and closes the mobile drawer with keyboard focus restored", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation />);

    const trigger = screen.getByRole("button", { name: "Open navigation" });
    expect(screen.getByRole("link", { name: "Grouped data" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await user.click(trigger);

    expect(screen.getByRole("dialog", { name: "Navigation menu" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Close navigation" })).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog", { name: "Navigation menu" })).not.toBeInTheDocument();
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
