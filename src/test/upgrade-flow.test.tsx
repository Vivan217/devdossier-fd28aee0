import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Generate from "@/pages/Generate";
import { UpgradeDialog } from "@/components/devdossier/UpgradeDialog";
import { QuotaExceededError } from "@/services/devdossier";

const mocks = vi.hoisted(() => ({
  auth: {
    user: { id: "test-user" }, loading: false, isPro: false,
    quota: { plan: "free", remaining: 0, daily_limit: 3, used_today: 3 },
    refreshQuota: vi.fn(),
  },
  generate: vi.fn(),
  info: vi.fn(),
  upgraded: vi.fn(),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => mocks.auth }));
vi.mock("@/components/ui/sonner", () => ({ toast: { info: mocks.info, success: vi.fn(), error: vi.fn() } }));
vi.mock("@/services/devdossier", async (original) => ({
  ...await original<typeof import("@/services/devdossier")>(),
  generateProfile: mocks.generate,
  getQuotaStatus: vi.fn(async () => mocks.auth.quota),
}));
vi.mock("@/components/devdossier/Navbar", () => ({ Navbar: () => null }));
vi.mock("@/components/devdossier/Footer", () => ({ Footer: () => null }));
vi.mock("@/components/devdossier/Seo", () => ({ Seo: () => null }));
vi.mock("@/components/devdossier/ProfileCard", () => ({ ProfileCard: () => null }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.isPro = false;
  mocks.auth.quota = { plan: "free", remaining: 0, daily_limit: 3, used_today: 3 };
  mocks.generate.mockResolvedValue({ github_username: "octocat", featured_repos: [] });
});
afterEach(cleanup);

function generator() {
  return <MemoryRouter initialEntries={["/generate?u=octocat"]}><Generate /></MemoryRouter>;
}

describe("provider-neutral upgrades", () => {
  it.each(["Monthly", "Annual"])("does not activate Pro or generate on a %s placeholder payment", (period) => {
    render(<UpgradeDialog open onOpenChange={vi.fn()} onUpgraded={mocks.upgraded} />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${period}`) }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Pay .* ${period}$`) }));
    expect(mocks.info).toHaveBeenCalledWith("Payments coming soon");
    expect(mocks.auth.isPro).toBe(false);
    expect(mocks.upgraded).not.toHaveBeenCalled();
    expect(mocks.auth.refreshQuota).not.toHaveBeenCalled();
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("blocks generation after all 3 free generations and opens upgrades", async () => {
    render(generator());
    await screen.findByRole("dialog");
    expect(mocks.auth.quota.used_today).toBe(3);
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("opens upgrades when generation returns a quota-exhausted error", async () => {
    mocks.auth.quota = { plan: "free", remaining: 1, daily_limit: 3, used_today: 2 };
    mocks.generate.mockRejectedValueOnce(new QuotaExceededError());
    render(generator());
    await screen.findByRole("dialog");
    expect(mocks.generate).toHaveBeenCalledExactlyOnceWith("octocat");
  });

  it("resumes the pending username exactly once only when the confirmed plan becomes Pro", async () => {
    const view = render(generator());
    await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: /^Pay/ }));
    expect(mocks.generate).not.toHaveBeenCalled();
    mocks.auth.isPro = true;
    mocks.auth.quota = { plan: "pro", remaining: Infinity, daily_limit: -1, used_today: 3 };
    view.rerender(generator());
    await waitFor(() => expect(mocks.generate).toHaveBeenCalledExactlyOnceWith("octocat"));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    view.rerender(generator());
    expect(mocks.generate).toHaveBeenCalledTimes(1);
  });
});
