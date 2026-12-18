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
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "correct-horse" } });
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
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    const password = screen.getByLabelText("Password *");
    expect(password).toHaveAttribute("aria-invalid", "true");
    expect(password).toHaveAttribute("aria-required", "true");
    expect(password).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByLabelText("Email *")).toHaveAttribute("autocomplete", "email");
    expect(document.getElementById(password.getAttribute("aria-describedby") ?? "")).toHaveTextContent(
      "Use at least 8 characters",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Use at least 8 characters");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid email beside the field", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "not-an-email" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "correct-horse" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByLabelText("Email *")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter an email address");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a signing-in label while the request is in progress", async () => {
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "correct-horse" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("button", { name: "Signing in" })).toBeDisabled();
  });

  it("shows the field error for an empty profile and does not save it", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: "token-1", token_type: "bearer", expires_in: 60 }))
      .mockResolvedValueOnce(jsonResponse(draft));
    vi.stubGlobal("fetch", fetchMock);
    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "correct-horse" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    fireEvent.click(await screen.findByRole("button", { name: "Save profile" }));

    const name = screen.getByLabelText("Name *");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById(name.getAttribute("aria-describedby") ?? "")).toHaveTextContent("Enter a value");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a value");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("rejects an oversized image before upload", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ access_token: "token-1", token_type: "bearer", expires_in: 60 }))
      .mockResolvedValueOnce(jsonResponse(draft));
    vi.stubGlobal("fetch", fetchMock);
    render(<BuilderApp apiUrl="http://127.0.0.1:8000" />);
    fireEvent.change(screen.getByLabelText("Email *"), { target: { value: "ada@example.com" } });
    fireEvent.change(screen.getByLabelText("Password *"), { target: { value: "correct-horse" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    fireEvent.click(await screen.findByRole("button", { name: "Uploads" }));

    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText("Image or resume"), { target: { files: [file] } });
    fireEvent.click(screen.getByRole("button", { name: "Upload file" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Image files must be 2 MB or smaller");
    expect(screen.getByRole("button", { name: "Upload file" })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
