import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_session
from app.dependencies import child_for_owner, get_current_user, get_owned_portfolio
from app.documents import (
    draft_document,
    education_document,
    experience_document,
    project_document,
    skill_document,
)
from app.models import EducationItem, ExperienceItem, Portfolio, Project, SkillGroup, User
from app.publishing import PublishError, require_publishable
from app.schemas import (
    EducationInput,
    ExperienceInput,
    ProfileInput,
    ProjectInput,
    SiteBundle,
    SkillInput,
    SocialsInput,
)

router = APIRouter(prefix="/api/v1/portfolio", tags=["portfolio"])


@router.post("/publish")
def publish_portfolio(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    try:
        require_publishable(session, portfolio)
    except PublishError as error:
        raise HTTPException(status_code=422, detail=error.detail) from None
    portfolio.published = True
    portfolio.published_at = datetime.now(UTC)
    return _save(session, portfolio)


@router.post("/unpublish")
def unpublish_portfolio(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    portfolio.published = False
    portfolio.published_at = None
    return _save(session, portfolio)


def _save(session: Session, portfolio: Portfolio) -> dict[str, object]:
    session.commit()
    session.refresh(portfolio)
    return draft_document(session, portfolio)


def _next_position(session: Session, model: type, portfolio_id: uuid.UUID) -> int:
    current = session.scalar(select(func.max(model.position)).where(model.portfolio_id == portfolio_id))
    return 0 if current is None else int(current) + 1


@router.get("")
def read_draft(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    return draft_document(session, portfolio)


@router.put("/profile")
def update_profile(
    body: ProfileInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    portfolio.profile = body.model_dump()
    return _save(session, portfolio)


@router.put("/site")
def update_site(
    body: SiteBundle,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    portfolio.site = body.site.model_dump(exclude_none=True)
    portfolio.theme = body.theme.model_dump()
    portfolio.section_order = body.sectionOrder
    portfolio.sections = body.sections.model_dump()
    return _save(session, portfolio)


@router.put("/socials")
def update_socials(
    body: SocialsInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    portfolio.socials = body.model_dump()
    return _save(session, portfolio)


@router.get("/skills")
def list_skills(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> list[dict[str, object]]:
    rows = session.scalars(
        select(SkillGroup).where(SkillGroup.portfolio_id == portfolio.id).order_by(SkillGroup.position)
    ).all()
    return [skill_document(row) for row in rows]


@router.post("/skills", status_code=201)
def create_skill(
    body: SkillInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = SkillGroup(
        portfolio_id=portfolio.id,
        position=_next_position(session, SkillGroup, portfolio.id),
        name=body.name,
        icon=body.icon,
        items=body.items,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return skill_document(row)


@router.put("/skills/{item_id}")
def update_skill(
    item_id: uuid.UUID,
    body: SkillInput,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = child_for_owner(session, SkillGroup, user, item_id)
    row.name = body.name
    row.icon = body.icon
    row.items = body.items
    session.commit()
    session.refresh(row)
    return skill_document(row)


@router.delete("/skills/{item_id}", status_code=204)
def delete_skill(
    item_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Response:
    session.delete(child_for_owner(session, SkillGroup, user, item_id))
    session.commit()
    return Response(status_code=204)


@router.get("/projects")
def list_projects(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> list[dict[str, object]]:
    rows = session.scalars(
        select(Project).where(Project.portfolio_id == portfolio.id).order_by(Project.position)
    ).all()
    return [project_document(row) for row in rows]


@router.post("/projects", status_code=201)
def create_project(
    body: ProjectInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = Project(
        portfolio_id=portfolio.id,
        position=_next_position(session, Project, portfolio.id),
        name=body.name,
        summary=body.summary,
        technologies=body.technologies,
        image=body.image,
        image_alt=body.imageAlt,
        live_url=body.liveUrl,
        repository_url=body.repositoryUrl,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return project_document(row)


@router.put("/projects/{item_id}")
def update_project(
    item_id: uuid.UUID,
    body: ProjectInput,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = child_for_owner(session, Project, user, item_id)
    row.name = body.name
    row.summary = body.summary
    row.technologies = body.technologies
    row.image = body.image
    row.image_alt = body.imageAlt
    row.live_url = body.liveUrl
    row.repository_url = body.repositoryUrl
    session.commit()
    session.refresh(row)
    return project_document(row)


@router.delete("/projects/{item_id}", status_code=204)
def delete_project(
    item_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Response:
    session.delete(child_for_owner(session, Project, user, item_id))
    session.commit()
    return Response(status_code=204)


@router.get("/experience")
def list_experience(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> list[dict[str, object]]:
    rows = session.scalars(
        select(ExperienceItem).where(ExperienceItem.portfolio_id == portfolio.id).order_by(ExperienceItem.position)
    ).all()
    return [experience_document(row) for row in rows]


@router.post("/experience", status_code=201)
def create_experience(
    body: ExperienceInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = ExperienceItem(
        portfolio_id=portfolio.id,
        position=_next_position(session, ExperienceItem, portfolio.id),
        role=body.role,
        organization=body.organization,
        location=body.location,
        start=body.start,
        end=body.end,
        summary=body.summary,
        highlights=body.highlights,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return experience_document(row)


@router.put("/experience/{item_id}")
def update_experience(
    item_id: uuid.UUID,
    body: ExperienceInput,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = child_for_owner(session, ExperienceItem, user, item_id)
    row.role = body.role
    row.organization = body.organization
    row.location = body.location
    row.start = body.start
    row.end = body.end
    row.summary = body.summary
    row.highlights = body.highlights
    session.commit()
    session.refresh(row)
    return experience_document(row)


@router.delete("/experience/{item_id}", status_code=204)
def delete_experience(
    item_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Response:
    session.delete(child_for_owner(session, ExperienceItem, user, item_id))
    session.commit()
    return Response(status_code=204)


@router.get("/education")
def list_education(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> list[dict[str, object]]:
    rows = session.scalars(
        select(EducationItem).where(EducationItem.portfolio_id == portfolio.id).order_by(EducationItem.position)
    ).all()
    return [education_document(row) for row in rows]


@router.post("/education", status_code=201)
def create_education(
    body: EducationInput,
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = EducationItem(
        portfolio_id=portfolio.id,
        position=_next_position(session, EducationItem, portfolio.id),
        credential=body.credential,
        organization=body.organization,
        location=body.location,
        start=body.start,
        end=body.end,
        summary=body.summary,
    )
    session.add(row)
    session.commit()
    session.refresh(row)
    return education_document(row)


@router.put("/education/{item_id}")
def update_education(
    item_id: uuid.UUID,
    body: EducationInput,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    row = child_for_owner(session, EducationItem, user, item_id)
    row.credential = body.credential
    row.organization = body.organization
    row.location = body.location
    row.start = body.start
    row.end = body.end
    row.summary = body.summary
    session.commit()
    session.refresh(row)
    return education_document(row)


@router.delete("/education/{item_id}", status_code=204)
def delete_education(
    item_id: uuid.UUID,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Response:
    session.delete(child_for_owner(session, EducationItem, user, item_id))
    session.commit()
    return Response(status_code=204)
