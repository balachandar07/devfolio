from pydantic import ValidationError

from app.documents import public_document
from app.models import Portfolio
from app.schemas import EducationInput, ExperienceInput, ProfileInput, ProjectInput, SiteBundle, SkillInput, SocialsInput
from sqlalchemy.orm import Session


class PublishError(Exception):
    def __init__(self, detail: str) -> None:
        self.detail = detail


def require_publishable(session: Session, portfolio: Portfolio) -> dict[str, object]:
    required = (portfolio.profile, portfolio.site, portfolio.socials, portfolio.sections, portfolio.section_order)
    if any(value is None for value in required):
        raise PublishError("Save the profile, site, and social links before publishing")

    document = public_document(session, portfolio)
    try:
        ProfileInput.model_validate(document["profile"])
        SiteBundle.model_validate(
            {
                "site": document["site"],
                "theme": document["theme"],
                "sectionOrder": document["sectionOrder"],
                "sections": document["sections"],
            }
        )
        SocialsInput.model_validate(document["socials"])
        for skill in _records(document["skills"]):
            SkillInput.model_validate(skill)
        for project in _records(document["projects"]):
            ProjectInput.model_validate(project)
        for item in _records(document["experience"]):
            ExperienceInput.model_validate(item)
        for item in _records(document["education"]):
            EducationInput.model_validate(item)
    except ValidationError as error:
        message = str(error.errors()[0]["msg"]).removeprefix("Value error, ")
        raise PublishError(message) from None
    return document


def _records(value: object) -> list[object]:
    return value if isinstance(value, list) else []
