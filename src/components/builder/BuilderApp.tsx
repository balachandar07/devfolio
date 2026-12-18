"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Container } from "@/components/layout/Container";
import {
  EducationEditor,
  ExperienceEditor,
  ProfileEditor,
  ProjectsEditor,
  SiteEditor,
  SkillsEditor,
  SocialsEditor,
  UploadEditor,
} from "@/components/builder/editors";
import { actionLabel, Field, Notice } from "@/components/builder/fields";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { ApiError, apiRequest, readAccessToken, subscribeAccessToken, writeAccessToken } from "@/lib/api-client";
import { draftToPortfolioInput, emailAddressError, passwordError } from "@/lib/builder-form";
import type { DraftRecord } from "@/lib/builder-draft";
import { parsePortfolio } from "@/lib/schema";
import type { Portfolio } from "@/types/portfolio";

const panels = ["Profile", "Site", "Socials", "Skills", "Projects", "Experience", "Education", "Uploads", "Preview"] as const;
type Panel = (typeof panels)[number];

export function BuilderApp({ apiUrl }: { apiUrl: string | null }) {
  return (
    <main id="main" tabIndex={-1} className="flex-1 py-12 outline-none sm:py-16">
      <Container className="grid max-w-3xl gap-8">
        <div className="grid gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Builder</h1>
          <p className="text-sm leading-6 text-muted">
            Edit the signed-in draft, preview it, and publish it. Visitors see the local portfolio file until this slug is published.
          </p>
        </div>
        {apiUrl ? <Editor apiUrl={apiUrl} /> : <Unavailable />}
      </Container>
    </main>
  );
}

function Unavailable() {
  return (
    <p className="rounded-3xl border border-border bg-card p-5 text-sm leading-6">
      Set NEXT_PUBLIC_API_URL to edit a portfolio. Leave it unset and the public site continues to use the local portfolio file.
    </p>
  );
}

function Editor({ apiUrl }: { apiUrl: string }) {
  const token = useSyncExternalStore(subscribeAccessToken, readAccessToken, () => null);
  if (!token) {
    return <AccountForm apiUrl={apiUrl} />;
  }
  return <DraftEditor apiUrl={apiUrl} token={token} />;
}

function AccountForm({ apiUrl }: { apiUrl: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordFieldError, setPasswordFieldError] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [pendingLabel, setPendingLabel] = useState("");

  async function submit(path: "/api/v1/auth/register" | "/api/v1/auth/login") {
    const nextEmailError = emailAddressError(email) ?? "";
    const nextPasswordError = passwordError(password) ?? "";
    setEmailError(nextEmailError);
    setPasswordFieldError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      setError(nextEmailError || nextPasswordError);
      return;
    }
    setError("");
    setPending(true);
    setPendingLabel(path === "/api/v1/auth/register" ? "Creating account" : "Signing in");
    try {
      if (path === "/api/v1/auth/register") {
        await apiRequest(apiUrl, path, { method: "POST", body: { email, password } });
      }
      const session = await apiRequest<{ access_token: string }>(apiUrl, "/api/v1/auth/login", {
        method: "POST",
        body: { email, password },
      });
      writeAccessToken(session.access_token);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The request failed");
    } finally {
      setPending(false);
      setPendingLabel("");
    }
  }

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border bg-card p-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit("/api/v1/auth/login");
      }}
    >
      <Field
        label="Email"
        value={email}
        onChange={setEmail}
        type="email"
        autoComplete="email"
        required
        error={emailError || undefined}
      />
      <Field
        label="Password"
        value={password}
        onChange={setPassword}
        type="password"
        autoComplete="current-password"
        required
        error={passwordFieldError || undefined}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <PrimaryButton
          type="submit"
          disabled={pending}
          aria-busy={pendingLabel === "Signing in" || undefined}
        >
          {actionLabel(pending, pendingLabel, "Sign in", "Signing in")}
        </PrimaryButton>
        <SecondaryButton
          type="button"
          disabled={pending}
          aria-busy={pendingLabel === "Creating account" || undefined}
          onClick={() => void submit("/api/v1/auth/register")}
        >
          {actionLabel(pending, pendingLabel, "Create account", "Creating account")}
        </SecondaryButton>
      </div>
    </form>
  );
}

function DraftEditor({ apiUrl, token }: { apiUrl: string; token: string }) {
  const [draft, setDraft] = useState<DraftRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [pending, setPending] = useState(false);
  const [pendingLabel, setPendingLabel] = useState("");
  const [panel, setPanel] = useState<Panel>("Profile");

  useEffect(() => {
    let cancelled = false;
    void apiRequest<DraftRecord>(apiUrl, "/api/v1/portfolio", { token })
      .then((next) => {
        if (!cancelled) {
          setDraft(next);
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        if (caught instanceof ApiError && caught.status === 401) {
          writeAccessToken(null);
          return;
        }
        setError(caught instanceof Error ? caught.message : "The request failed");
      });
    return () => {
      cancelled = true;
    };
  }, [apiUrl, token]);

  if (error) {
    return <Notice tone="error">{error}</Notice>;
  }
  if (!draft) {
    return <p className="text-sm text-muted">Loading portfolio.</p>;
  }

  const session = {
    apiUrl,
    token,
    draft,
    onDraft: setDraft,
    onUnauthorized: () => writeAccessToken(null),
  };

  async function changePublication(path: "/api/v1/portfolio/publish" | "/api/v1/portfolio/unpublish", success: string) {
    setPending(true);
    setPendingLabel(path === "/api/v1/portfolio/publish" ? "Publishing" : "Unpublishing");
    setActionError("");
    setNotice("");
    try {
      const next = await apiRequest<DraftRecord>(apiUrl, path, { method: "POST", token });
      setDraft(next);
      setNotice(success);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        writeAccessToken(null);
        return;
      }
      setActionError(caught instanceof Error ? caught.message : "The request failed");
    } finally {
      setPending(false);
      setPendingLabel("");
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {draft.published
            ? `Published as ${draft.publicSlug}.`
            : `Not published. Set NEXT_PUBLIC_PORTFOLIO_SLUG to ${draft.publicSlug} for the public page.`}
        </p>
        <div className="flex flex-wrap gap-2">
          <PrimaryButton
            type="button"
            disabled={pending}
            aria-busy={pendingLabel === "Publishing" || undefined}
            onClick={() => void changePublication("/api/v1/portfolio/publish", "Published.")}
          >
            {actionLabel(pending, pendingLabel, "Publish", "Publishing")}
          </PrimaryButton>
          {draft.published ? (
            <SecondaryButton
              type="button"
              disabled={pending}
              aria-busy={pendingLabel === "Unpublishing" || undefined}
              onClick={() => void changePublication("/api/v1/portfolio/unpublish", "Unpublished.")}
            >
              {actionLabel(pending, pendingLabel, "Unpublish", "Unpublishing")}
            </SecondaryButton>
          ) : null}
          <SecondaryButton type="button" onClick={() => writeAccessToken(null)}>
            Sign out
          </SecondaryButton>
        </div>
      </div>
      {actionError ? <Notice tone="error">{actionError}</Notice> : null}
      {notice ? <Notice tone="ok">{notice}</Notice> : null}
      <nav aria-label="Builder sections" className="flex flex-wrap gap-2">
        {panels.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={panel === item ? "page" : undefined}
            className={
              panel === item
                ? "inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground"
                : "inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-medium"
            }
            onClick={() => setPanel(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      <div className="rounded-3xl border border-border bg-card p-5">
        {panel === "Profile" ? <ProfileEditor {...session} /> : null}
        {panel === "Site" ? <SiteEditor {...session} /> : null}
        {panel === "Socials" ? <SocialsEditor {...session} /> : null}
        {panel === "Skills" ? <SkillsEditor {...session} /> : null}
        {panel === "Projects" ? <ProjectsEditor {...session} /> : null}
        {panel === "Experience" ? <ExperienceEditor {...session} /> : null}
        {panel === "Education" ? <EducationEditor {...session} /> : null}
        {panel === "Uploads" ? (
          <UploadEditor apiUrl={apiUrl} token={token} onUnauthorized={() => writeAccessToken(null)} />
        ) : null}
        {panel === "Preview" ? <PreviewPanel draft={draft} /> : null}
      </div>
    </div>
  );
}

function previewPortfolio(draft: DraftRecord): Portfolio | null {
  try {
    return parsePortfolio(draftToPortfolioInput(draft));
  } catch {
    return null;
  }
}

function PreviewPanel({ draft }: { draft: DraftRecord }) {
  const portfolio = previewPortfolio(draft);
  if (!portfolio) {
    return <p className="text-sm text-muted">Save a complete portfolio to preview it.</p>;
  }
  return <PortfolioView portfolio={portfolio} source="api" />;
}
