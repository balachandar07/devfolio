"use client";

import { useState } from "react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { ApiError, apiRequest } from "@/lib/api-client";
import {
  formatAdditional,
  isSectionOrder,
  joinList,
  parseAdditional,
  projectPayload,
  splitList,
} from "@/lib/builder-form";
import { blankSections, type DraftRecord } from "@/lib/builder-draft";
import { skillIconNames, themeModes, type PortfolioSections, type ThemeMode } from "@/types/portfolio";
import { CheckField, Field, Notice, SelectField } from "@/components/builder/fields";

type Session = {
  apiUrl: string;
  token: string;
  draft: DraftRecord;
  onDraft: (draft: DraftRecord) => void;
  onUnauthorized: () => void;
};

async function reload(session: Session): Promise<void> {
  const next = await apiRequest<DraftRecord>(session.apiUrl, "/api/v1/portfolio", { token: session.token });
  session.onDraft(next);
}

function useSave(session: Session) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<void>, success: string) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        session.onUnauthorized();
        return;
      }
      setError(caught instanceof Error ? caught.message : "The request failed");
    } finally {
      setPending(false);
    }
  }

  return { message, error, pending, run };
}

function Feedback({ message, error }: { message: string; error: string }) {
  if (error) {
    return <Notice tone="error">{error}</Notice>;
  }
  if (message) {
    return <Notice tone="ok">{message}</Notice>;
  }
  return null;
}

export function ProfileEditor(session: Session) {
  const profile = session.draft.profile;
  const [name, setName] = useState(profile?.name ?? "");
  const [designation, setDesignation] = useState(profile?.designation ?? "");
  const [introduction, setIntroduction] = useState(profile?.introduction ?? "");
  const [about, setAbout] = useState(joinList(profile?.about));
  const [location, setLocation] = useState(profile?.location ?? "");
  const [available, setAvailable] = useState(profile?.availableForOpportunities ?? false);
  const [availabilityLabel, setAvailabilityLabel] = useState(profile?.availabilityLabel ?? "");
  const [unavailableLabel, setUnavailableLabel] = useState(profile?.unavailableLabel ?? "");
  const [image, setImage] = useState(profile?.image ?? "");
  const [imageAlt, setImageAlt] = useState(profile?.imageAlt ?? "");
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl ?? "");
  const [resumeLabel, setResumeLabel] = useState(profile?.resumeLabel ?? "");
  const [projectsLabel, setProjectsLabel] = useState(profile?.projectsLabel ?? "");
  const save = useSave(session);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(session.apiUrl, "/api/v1/portfolio/profile", {
            method: "PUT",
            token: session.token,
            body: {
              name,
              designation,
              introduction,
              about: splitList(about),
              location,
              availableForOpportunities: available,
              availabilityLabel,
              unavailableLabel,
              image,
              imageAlt,
              resumeUrl,
              resumeLabel,
              projectsLabel,
            },
          });
          await reload(session);
        }, "Profile saved.");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" value={name} onChange={setName} />
        <Field label="Designation" value={designation} onChange={setDesignation} />
        <Field label="Location" value={location} onChange={setLocation} />
        <Field label="Projects link label" value={projectsLabel} onChange={setProjectsLabel} />
      </div>
      <Field label="Introduction" value={introduction} onChange={setIntroduction} multiline />
      <Field label="About paragraphs" value={about} onChange={setAbout} multiline placeholder="One paragraph on each line" />
      <CheckField label="Available for opportunities" checked={available} onChange={setAvailable} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Available label" value={availabilityLabel} onChange={setAvailabilityLabel} />
        <Field label="Unavailable label" value={unavailableLabel} onChange={setUnavailableLabel} />
        <Field label="Portrait path or URL" value={image} onChange={setImage} />
        <Field label="Portrait description" value={imageAlt} onChange={setImageAlt} />
        <Field label="Resume path or URL" value={resumeUrl} onChange={setResumeUrl} />
        <Field label="Resume label" value={resumeLabel} onChange={setResumeLabel} />
      </div>
      <Feedback message={save.message} error={save.error} />
      <PrimaryButton type="submit" disabled={save.pending}>
        Save profile
      </PrimaryButton>
    </form>
  );
}

export function SiteEditor(session: Session) {
  const site = session.draft.site;
  const [brand, setBrand] = useState(site?.brand ?? "");
  const [title, setTitle] = useState(site?.title ?? "");
  const [description, setDescription] = useState(site?.description ?? "");
  const [url, setUrl] = useState(site?.url ?? "http://localhost:3000");
  const [locale, setLocale] = useState(site?.locale ?? "en");
  const [keywords, setKeywords] = useState(joinList(site?.keywords));
  const [copyrightYear, setCopyrightYear] = useState(site?.copyrightYear ?? "");
  const [logo, setLogo] = useState(site?.logo ?? "");
  const [sampleNotice, setSampleNotice] = useState(site?.sampleNotice ?? "");
  const [defaultMode, setDefaultMode] = useState<ThemeMode>(session.draft.theme?.defaultMode ?? "system");
  const [sectionOrder, setSectionOrder] = useState(joinList(session.draft.sectionOrder ?? [...blankOrder()]));
  const [sections, setSections] = useState<PortfolioSections>(session.draft.sections ?? blankSections());
  const save = useSave(session);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const order = splitList(sectionOrder);
        if (!isSectionOrder(order)) {
          void save.run(async () => {
            throw new Error("List each section exactly once");
          }, "");
          return;
        }
        void save.run(async () => {
          await apiRequest(session.apiUrl, "/api/v1/portfolio/site", {
            method: "PUT",
            token: session.token,
            body: {
              site: {
                brand,
                title,
                description,
                url,
                locale,
                keywords: splitList(keywords),
                copyrightYear,
                logo,
                sampleNotice: sampleNotice.trim() ? sampleNotice.trim() : null,
              },
              theme: { defaultMode, preset: "indigo" },
              sectionOrder: order,
              sections,
            },
          });
          await reload(session);
        }, "Site saved.");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" value={brand} onChange={setBrand} />
        <Field label="Title" value={title} onChange={setTitle} />
        <Field label="Site URL" value={url} onChange={setUrl} />
        <Field label="Locale" value={locale} onChange={setLocale} placeholder="en" />
        <Field label="Copyright year" value={copyrightYear} onChange={setCopyrightYear} placeholder="2026" />
        <Field label="Logo path or URL" value={logo} onChange={setLogo} />
      </div>
      <Field label="Description" value={description} onChange={setDescription} multiline />
      <Field label="Keywords" value={keywords} onChange={setKeywords} multiline placeholder="One keyword on each line" />
      <Field label="Sample notice" value={sampleNotice} onChange={setSampleNotice} placeholder="Optional" />
      <SelectField label="Default theme" value={defaultMode} onChange={(value) => setDefaultMode(value as ThemeMode)}>
        {themeModes.map((mode) => (
          <option key={mode} value={mode}>
            {mode}
          </option>
        ))}
      </SelectField>
      <Field
        label="Section order"
        value={sectionOrder}
        onChange={setSectionOrder}
        multiline
        placeholder={"home\nabout\nskills\nprojects\nexperience\neducation\ncontact"}
      />
      {sections.home ? (
        <fieldset className="grid gap-3 rounded-3xl border border-border p-4">
          <legend className="px-1 text-sm font-semibold">home</legend>
          <Field
            label="Label"
            value={sections.home.label}
            onChange={(label) => setSections({ ...sections, home: { ...sections.home, label } })}
          />
          <CheckField
            label="Shown"
            checked={sections.home.enabled}
            onChange={(enabled) => setSections({ ...sections, home: { ...sections.home, enabled } })}
          />
        </fieldset>
      ) : null}
      {(["about", "skills", "projects", "experience", "education", "contact"] as const).map((id) => {
        const section = sections[id];
        return (
          <fieldset key={id} className="grid gap-3 rounded-3xl border border-border p-4">
            <legend className="px-1 text-sm font-semibold">{id}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Label"
                value={section.label}
                onChange={(label) => setSections({ ...sections, [id]: { ...section, label } })}
              />
              <Field
                label="Eyebrow"
                value={section.eyebrow}
                onChange={(eyebrow) => setSections({ ...sections, [id]: { ...section, eyebrow } })}
              />
              <Field
                label="Title"
                value={section.title}
                onChange={(titleText) => setSections({ ...sections, [id]: { ...section, title: titleText } })}
              />
            </div>
            <Field
              label="Description"
              value={section.description}
              onChange={(text) => setSections({ ...sections, [id]: { ...section, description: text } })}
              multiline
            />
            <CheckField
              label="Shown"
              checked={section.enabled}
              onChange={(enabled) => setSections({ ...sections, [id]: { ...section, enabled } })}
            />
          </fieldset>
        );
      })}
      <Feedback message={save.message} error={save.error} />
      <PrimaryButton type="submit" disabled={save.pending}>
        Save site
      </PrimaryButton>
    </form>
  );
}

function blankOrder() {
  return ["home", "about", "skills", "projects", "experience", "education", "contact"] as const;
}

export function SocialsEditor(session: Session) {
  const socials = session.draft.socials;
  const [github, setGithub] = useState(socials?.github ?? "");
  const [linkedin, setLinkedin] = useState(socials?.linkedin ?? "");
  const [email, setEmail] = useState(socials?.email ?? "");
  const [additional, setAdditional] = useState(formatAdditional(socials?.additional));
  const save = useSave(session);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(session.apiUrl, "/api/v1/portfolio/socials", {
            method: "PUT",
            token: session.token,
            body: { github, linkedin, email, additional: parseAdditional(additional) },
          });
          await reload(session);
        }, "Social links saved.");
      }}
    >
      <Field label="GitHub URL" value={github} onChange={setGithub} />
      <Field label="LinkedIn URL" value={linkedin} onChange={setLinkedin} />
      <Field label="Email" value={email} onChange={setEmail} type="email" />
      <Field
        label="Additional links"
        value={additional}
        onChange={setAdditional}
        multiline
        placeholder="Website | https://example.org"
      />
      <Feedback message={save.message} error={save.error} />
      <PrimaryButton type="submit" disabled={save.pending}>
        Save social links
      </PrimaryButton>
    </form>
  );
}

export function SkillsEditor(session: Session) {
  return (
    <div className="grid gap-6">
      {session.draft.skills.map((skill) => (
        <SkillForm key={skill.id} session={session} skill={skill} />
      ))}
      <SkillForm session={session} />
    </div>
  );
}

function SkillForm({
  session,
  skill,
}: {
  session: Session;
  skill?: DraftRecord["skills"][number];
}) {
  const [name, setName] = useState(skill?.name ?? "");
  const [icon, setIcon] = useState(skill?.icon ?? "code");
  const [items, setItems] = useState(joinList(skill?.items));
  const save = useSave(session);

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(session.apiUrl, skill ? `/api/v1/portfolio/skills/${skill.id}` : "/api/v1/portfolio/skills", {
            method: skill ? "PUT" : "POST",
            token: session.token,
            body: { name, icon, items: splitList(items) },
          });
          await reload(session);
          if (!skill) {
            setName("");
            setIcon("code");
            setItems("");
          }
        }, skill ? "Skill saved." : "Skill added.");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Skill group" value={name} onChange={setName} />
        <SelectField label="Icon" value={icon} onChange={(value) => setIcon(value as typeof icon)}>
          {skillIconNames.map((nameOption) => (
            <option key={nameOption} value={nameOption}>
              {nameOption}
            </option>
          ))}
        </SelectField>
      </div>
      <Field label="Items" value={items} onChange={setItems} multiline placeholder="One item on each line" />
      <Feedback message={save.message} error={save.error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={save.pending}>
          {skill ? "Save skill" : "Add skill"}
        </PrimaryButton>
        {skill ? (
          <SecondaryButton
            type="button"
            disabled={save.pending}
            onClick={() => {
              void save.run(async () => {
                await apiRequest(session.apiUrl, `/api/v1/portfolio/skills/${skill.id}`, {
                  method: "DELETE",
                  token: session.token,
                });
                await reload(session);
              }, "Skill deleted.");
            }}
          >
            Delete skill
          </SecondaryButton>
        ) : null}
      </div>
    </form>
  );
}

export function ProjectsEditor(session: Session) {
  return (
    <div className="grid gap-6">
      {session.draft.projects.map((project) => (
        <ProjectForm key={project.id} session={session} project={project} />
      ))}
      <ProjectForm session={session} />
    </div>
  );
}

function ProjectForm({
  session,
  project,
}: {
  session: Session;
  project?: DraftRecord["projects"][number];
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [technologies, setTechnologies] = useState(joinList(project?.technologies));
  const [image, setImage] = useState(project?.image ?? "");
  const [imageAlt, setImageAlt] = useState(project?.imageAlt ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? "");
  const [repositoryUrl, setRepositoryUrl] = useState(project?.repositoryUrl ?? "");
  const save = useSave(session);

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(
            session.apiUrl,
            project ? `/api/v1/portfolio/projects/${project.id}` : "/api/v1/portfolio/projects",
            {
              method: project ? "PUT" : "POST",
              token: session.token,
              body: projectPayload({ name, summary, technologies, image, imageAlt, liveUrl, repositoryUrl }),
            },
          );
          await reload(session);
          if (!project) {
            setName("");
            setSummary("");
            setTechnologies("");
            setImage("");
            setImageAlt("");
            setLiveUrl("");
            setRepositoryUrl("");
          }
        }, project ? "Project saved." : "Project added.");
      }}
    >
      <Field label="Project name" value={name} onChange={setName} />
      <Field label="Summary" value={summary} onChange={setSummary} multiline />
      <Field label="Technologies" value={technologies} onChange={setTechnologies} multiline placeholder="One technology on each line" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Image path or URL" value={image} onChange={setImage} />
        <Field label="Image description" value={imageAlt} onChange={setImageAlt} />
        <Field label="Live URL" value={liveUrl} onChange={setLiveUrl} placeholder="Leave blank if there is no live site" />
        <Field label="Repository URL" value={repositoryUrl} onChange={setRepositoryUrl} placeholder="Leave blank if there is no repository" />
      </div>
      <Feedback message={save.message} error={save.error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={save.pending}>
          {project ? "Save project" : "Add project"}
        </PrimaryButton>
        {project ? (
          <SecondaryButton
            type="button"
            disabled={save.pending}
            onClick={() => {
              void save.run(async () => {
                await apiRequest(session.apiUrl, `/api/v1/portfolio/projects/${project.id}`, {
                  method: "DELETE",
                  token: session.token,
                });
                await reload(session);
              }, "Project deleted.");
            }}
          >
            Delete project
          </SecondaryButton>
        ) : null}
      </div>
    </form>
  );
}

export function ExperienceEditor(session: Session) {
  return (
    <div className="grid gap-6">
      {session.draft.experience.map((item) => (
        <ExperienceForm key={item.id} session={session} item={item} />
      ))}
      <ExperienceForm session={session} />
    </div>
  );
}

function ExperienceForm({
  session,
  item,
}: {
  session: Session;
  item?: DraftRecord["experience"][number];
}) {
  const [role, setRole] = useState(item?.role ?? "");
  const [organization, setOrganization] = useState(item?.organization ?? "");
  const [location, setLocation] = useState(item?.location ?? "");
  const [start, setStart] = useState(item?.start ?? "");
  const [end, setEnd] = useState(item?.end ?? "");
  const [summary, setSummary] = useState(item?.summary ?? "");
  const [highlights, setHighlights] = useState(joinList(item?.highlights));
  const save = useSave(session);

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(
            session.apiUrl,
            item ? `/api/v1/portfolio/experience/${item.id}` : "/api/v1/portfolio/experience",
            {
              method: item ? "PUT" : "POST",
              token: session.token,
              body: {
                role,
                organization,
                location,
                start,
                end,
                summary,
                highlights: splitList(highlights),
              },
            },
          );
          await reload(session);
          if (!item) {
            setRole("");
            setOrganization("");
            setLocation("");
            setStart("");
            setEnd("");
            setSummary("");
            setHighlights("");
          }
        }, item ? "Experience saved." : "Experience added.");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role" value={role} onChange={setRole} />
        <Field label="Organization" value={organization} onChange={setOrganization} />
        <Field label="Location" value={location} onChange={setLocation} />
        <Field label="Start" value={start} onChange={setStart} />
        <Field label="End" value={end} onChange={setEnd} />
      </div>
      <Field label="Summary" value={summary} onChange={setSummary} multiline />
      <Field label="Highlights" value={highlights} onChange={setHighlights} multiline placeholder="One highlight on each line. Leave blank if none are listed." />
      <Feedback message={save.message} error={save.error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={save.pending}>
          {item ? "Save experience" : "Add experience"}
        </PrimaryButton>
        {item ? (
          <SecondaryButton
            type="button"
            disabled={save.pending}
            onClick={() => {
              void save.run(async () => {
                await apiRequest(session.apiUrl, `/api/v1/portfolio/experience/${item.id}`, {
                  method: "DELETE",
                  token: session.token,
                });
                await reload(session);
              }, "Experience deleted.");
            }}
          >
            Delete experience
          </SecondaryButton>
        ) : null}
      </div>
    </form>
  );
}

export function EducationEditor(session: Session) {
  return (
    <div className="grid gap-6">
      {session.draft.education.map((item) => (
        <EducationForm key={item.id} session={session} item={item} />
      ))}
      <EducationForm session={session} />
    </div>
  );
}

function EducationForm({
  session,
  item,
}: {
  session: Session;
  item?: DraftRecord["education"][number];
}) {
  const [credential, setCredential] = useState(item?.credential ?? "");
  const [organization, setOrganization] = useState(item?.organization ?? "");
  const [location, setLocation] = useState(item?.location ?? "");
  const [start, setStart] = useState(item?.start ?? "");
  const [end, setEnd] = useState(item?.end ?? "");
  const [summary, setSummary] = useState(item?.summary ?? "");
  const save = useSave(session);

  return (
    <form
      className="grid gap-4 rounded-3xl border border-border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save.run(async () => {
          await apiRequest(
            session.apiUrl,
            item ? `/api/v1/portfolio/education/${item.id}` : "/api/v1/portfolio/education",
            {
              method: item ? "PUT" : "POST",
              token: session.token,
              body: { credential, organization, location, start, end, summary },
            },
          );
          await reload(session);
          if (!item) {
            setCredential("");
            setOrganization("");
            setLocation("");
            setStart("");
            setEnd("");
            setSummary("");
          }
        }, item ? "Education saved." : "Education added.");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Credential" value={credential} onChange={setCredential} />
        <Field label="Organization" value={organization} onChange={setOrganization} />
        <Field label="Location" value={location} onChange={setLocation} />
        <Field label="Start" value={start} onChange={setStart} placeholder="Not listed" />
        <Field label="End" value={end} onChange={setEnd} placeholder="Not listed" />
      </div>
      <Field label="Summary" value={summary} onChange={setSummary} multiline />
      <Feedback message={save.message} error={save.error} />
      <div className="flex flex-wrap gap-2">
        <PrimaryButton type="submit" disabled={save.pending}>
          {item ? "Save education" : "Add education"}
        </PrimaryButton>
        {item ? (
          <SecondaryButton
            type="button"
            disabled={save.pending}
            onClick={() => {
              void save.run(async () => {
                await apiRequest(session.apiUrl, `/api/v1/portfolio/education/${item.id}`, {
                  method: "DELETE",
                  token: session.token,
                });
                await reload(session);
              }, "Education deleted.");
            }}
          >
            Delete education
          </SecondaryButton>
        ) : null}
      </div>
    </form>
  );
}

export function UploadEditor({ apiUrl, token, onUnauthorized }: Pick<Session, "apiUrl" | "token" | "onUnauthorized">) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!file) {
          setError("Choose a JPEG, PNG, WebP, or PDF file");
          setMessage("");
          return;
        }
        const form = new FormData();
        form.append("file", file);
        setPending(true);
        setError("");
        setMessage("");
        void apiRequest<{ url: string }>(apiUrl, "/api/v1/uploads", { method: "POST", token, form })
          .then((created) => {
            setUrl(created.url);
            setMessage("File uploaded. Paste the URL into a portrait, project image, or resume field.");
          })
          .catch((caught: unknown) => {
            if (caught instanceof ApiError && caught.status === 401) {
              onUnauthorized();
              return;
            }
            setError(caught instanceof Error ? caught.message : "The request failed");
          })
          .finally(() => setPending(false));
      }}
    >
      <label className="grid gap-1.5 text-sm font-medium">
        Image or resume
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
          className="min-h-11 w-full text-sm"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      <p className="text-sm text-muted">JPEG, PNG, and WebP up to 2 MB. PDF resumes up to 5 MB. SVG files are not accepted.</p>
      {url ? <Field label="Uploaded file URL" value={url} onChange={setUrl} /> : null}
      <Feedback message={message} error={error} />
      <PrimaryButton type="submit" disabled={pending}>
        Upload file
      </PrimaryButton>
    </form>
  );
}
