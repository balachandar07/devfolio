import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuilderApp } from "@/components/builder/BuilderApp";

const draft = {
  id: "portfolio-1",
  published: false,
  publicSlug: "ada",
  site: null,
  profile: null,
  socials: null,
  theme: null,
  sectionOrder: null,
  sections: null,
  skills: [],
  projects: [],
  experience: [],
  education: [],
};

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => body,
  };
}

describe("builder screen", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("stays on the local portfolio file when the API URL is unset", () => {
    render(<BuilderApp apiUrl={null} />);

    expect(screen.getByRole("heading", { name: "Builder" })).toBeInTheDocument();
    expect(screen.getByText(/Set NEXT_PUBLIC_API_URL/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("signs in and loads the empty draft without a publish control", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: "token-1", token_type: "bearer", expires_in: 60 }))
      .mockResolvedValueOnce(jsonResponse(draft));
    vi.stubGlobal("fetch", fetchMock);

    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "correct-horse" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("button", { name: "Save profile" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    expect(screen.getByText(/Not published/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Unpublish" })).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/v1/auth/login",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/api/v1/portfolio",
      expect.objectContaining({
        method: "GET",
        headers: expect.any(Headers),
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Skills" }));
    expect(screen.getByRole("button", { name: "Add skill" })).toBeInTheDocument();
  });

  it("does not call the API for a short password", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Use at least 8 characters");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
