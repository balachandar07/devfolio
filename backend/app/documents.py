from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import EducationItem, ExperienceItem, Portfolio, Project, SkillGroup, User


def draft_document(session: Session, portfolio: Portfolio) -> dict[str, object]:
    skills = session.scalars(
        select(SkillGroup).where(SkillGroup.portfolio_id == portfolio.id).order_by(SkillGroup.position)
    ).all()
    projects = session.scalars(
        select(Project).where(Project.portfolio_id == portfolio.id).order_by(Project.position)
    ).all()
    experience = session.scalars(
        select(ExperienceItem).where(ExperienceItem.portfolio_id == portfolio.id).order_by(ExperienceItem.position)
    ).all()
    education = session.scalars(
        select(EducationItem).where(EducationItem.portfolio_id == portfolio.id).order_by(EducationItem.position)
    ).all()

    owner = session.get(User, portfolio.user_id)
    return {
        "id": str(portfolio.id),
        "published": portfolio.published,
        "publicSlug": owner.public_slug if owner is not None else "",
        "site": portfolio.site,
        "profile": portfolio.profile,
        "socials": portfolio.socials,
        "theme": portfolio.theme,
        "sectionOrder": portfolio.section_order,
        "sections": portfolio.sections,
        "skills": [skill_document(item) for item in skills],
        "projects": [project_document(item) for item in projects],
        "experience": [experience_document(item) for item in experience],
        "education": [education_document(item) for item in education],
    }


def public_document(session: Session, portfolio: Portfolio) -> dict[str, object]:
    draft = draft_document(session, portfolio)
    document = {
        "site": draft["site"],
        "profile": draft["profile"],
        "socials": draft["socials"],
        "theme": draft["theme"] or {"defaultMode": "system", "preset": "indigo"},
        "sectionOrder": draft["sectionOrder"],
        "sections": draft["sections"],
        "skills": _without_ids(draft["skills"]),
        "projects": _without_ids(draft["projects"]),
        "experience": _without_ids(draft["experience"]),
        "education": _without_ids(draft["education"]),
    }
    omitted = _omit_none(document)
    if not isinstance(omitted, dict):
        return {}
    return omitted


def _omit_none(value: object) -> object:
    if isinstance(value, dict):
        return {key: _omit_none(item) for key, item in value.items() if item is not None}
    if isinstance(value, list):
        return [_omit_none(item) for item in value]
    return value


def _without_ids(items: object) -> list[dict[str, object]]:
    if not isinstance(items, list):
        return []
    return [
        {key: value for key, value in item.items() if key != "id"}
        for item in items
        if isinstance(item, dict)
    ]


def skill_document(item: SkillGroup) -> dict[str, object]:
    return {"id": str(item.id), "name": item.name, "icon": item.icon, "items": item.items}


def experience_document(item: ExperienceItem) -> dict[str, object]:
    return {
        "id": str(item.id),
        "role": item.role,
        "organization": item.organization,
        "location": item.location,
        "start": item.start,
        "end": item.end,
        "summary": item.summary,
        "highlights": item.highlights,
    }


def education_document(item: EducationItem) -> dict[str, object]:
    return {
        "id": str(item.id),
        "credential": item.credential,
        "organization": item.organization,
        "location": item.location,
        "start": item.start,
        "end": item.end,
        "summary": item.summary,
    }


def project_document(item: Project) -> dict[str, object]:
    document: dict[str, object] = {
        "id": str(item.id),
        "name": item.name,
        "summary": item.summary,
        "technologies": item.technologies,
        "image": item.image,
        "imageAlt": item.image_alt,
    }
    if item.live_url:
        document["liveUrl"] = item.live_url
    if item.repository_url:
        document["repositoryUrl"] = item.repository_url
    return document
