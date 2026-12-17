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
import { Field, Notice } from "@/components/builder/fields";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { ApiError, apiRequest, readAccessToken, subscribeAccessToken, writeAccessToken } from "@/lib/api-client";
import type { DraftRecord } from "@/lib/builder-draft";

const panels = ["Profile", "Site", "Socials", "Skills", "Projects", "Experience", "Education", "Uploads"] as const;
type Panel = (typeof panels)[number];

export function BuilderApp({ apiUrl }: { apiUrl: string | null }) {
  return (
    <main id="main" tabIndex={-1} className="flex-1 py-12 outline-none sm:py-16">
      <Container className="grid max-w-3xl gap-8">
        <div className="grid gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Builder</h1>
          <p className="text-sm leading-6 text-muted">
            Edit the signed-in draft. The public page keeps using the local portfolio file until publishing is available.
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
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(path: "/api/v1/auth/register" | "/api/v1/auth/login") {
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters");
      return;
    }
    setPending(true);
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
    }
  }

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit("/api/v1/auth/login");
      }}
    >
      <Field label="Email" value={email} onChange={setEmail} type="email" />
      <Field label="Password" value={password} onChange={setPassword} type="password" />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={pending}>
          Sign in
        </PrimaryButton>
        <SecondaryButton type="button" disabled={pending} onClick={() => void submit("/api/v1/auth/register")}>
          Create account
        </SecondaryButton>
      </div>
    </form>
  );
}

function DraftEditor({ apiUrl, token }: { apiUrl: string; token: string }) {
  const [draft, setDraft] = useState<DraftRecord | null>(null);
  const [error, setError] = useState("");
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

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Draft only. Publishing is not available in this version.</p>
        <SecondaryButton type="button" onClick={() => writeAccessToken(null)}>
          Sign out
        </SecondaryButton>
      </div>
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
      </div>
    </div>
  );
}
