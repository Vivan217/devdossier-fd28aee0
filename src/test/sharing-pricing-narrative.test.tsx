import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ProfileCard } from "@/components/devdossier/ProfileCard";
import { detectPricingCurrency, formatPlanPrice } from "@/config/pricing";
import { getPublicProfileUrl, type Profile } from "@/services/devdossier";

describe("sharing, free narratives, and regional pricing", () => {
  it("creates a direct public profile URL for sharing", () => {
    expect(getPublicProfileUrl("octocat")).toBe(
      "https://devdossier.lovable.app/profile/octocat",
    );
  });

  it.each(["Asia/Kolkata", "Asia/Calcutta"]) (
    "defaults %s to INR pricing",
    (timeZone) => {
      expect(detectPricingCurrency(timeZone)).toBe("INR");
      expect(formatPlanPrice("INR", "monthly")).toBe("₹99");
      expect(formatPlanPrice("INR", "annual")).toBe("₹799");
    },
  );

  it("defaults other regions to USD pricing", () => {
    expect(detectPricingCurrency("America/Los_Angeles")).toBe("USD");
    expect(formatPlanPrice("USD", "monthly")).toBe("$2");
    expect(formatPlanPrice("USD", "annual")).toBe("$15");
  });

  it("shows the AI narrative to a free-plan profile viewer", () => {
    const narrative = "Builds thoughtful open-source tools for developers.";
    const profile = {
      github_username: "octocat",
      name: "Octocat",
      bio: "Open-source developer",
      location: null,
      followers: 42,
      following: 12,
      public_repos: 8,
      total_stars: 100,
      view_count: 0,
      avatar_url: "https://github.com/octocat.png",
      updated_at: "2026-12-15T00:00:00Z",
      ai_summary: narrative,
      top_languages: [],
      top_repos: [],
      featured_repos: [],
    } as unknown as Profile;

    render(
      <MemoryRouter>
        <ProfileCard profile={profile} isPro={false} showViews={false} />
      </MemoryRouter>,
    );

    expect(screen.getByText("AI Narrative")).toBeInTheDocument();
    expect(screen.getByText(narrative)).toBeInTheDocument();
    expect(screen.queryByText(/AI Narrative\s*[·-]\s*Pro/i)).not.toBeInTheDocument();
  });
});