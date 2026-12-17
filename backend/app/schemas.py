import re
from typing import Annotated, Literal
from urllib.parse import urlparse

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, model_validator

from app.accounts import EMAIL_PATTERN

SECTION_IDS = ("home", "about", "skills", "projects", "experience", "education", "contact")


def required_text(value: str) -> str:
    stripped = value.strip()
    if not stripped:
        raise ValueError("Enter a value")
    return stripped


def http_url(value: str) -> str:
    stripped = required_text(value)
    parsed = urlparse(stripped)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("Enter an http or https URL")
    return stripped


def optional_http_url(value: str | None) -> str | None:
    if value is None:
        return None
    return http_url(value)


def asset_path(value: str) -> str:
    stripped = required_text(value)
    if stripped.startswith("/") and not stripped.startswith("//") and ".." not in stripped:
        return stripped
    return http_url(stripped)


def email_address(value: str) -> str:
    stripped = required_text(value).lower()
    if EMAIL_PATTERN.fullmatch(stripped) is None:
        raise ValueError("Enter an email address")
    return stripped


def locale_tag(value: str) -> str:
    stripped = required_text(value)
    if not re.fullmatch(r"[a-z]{2}(?:-[A-Z]{2})?", stripped):
        raise ValueError("Use a locale such as en or en-US")
    return stripped


def copyright_year(value: str) -> str:
    stripped = required_text(value)
    if not re.fullmatch(r"\d{4}", stripped):
        raise ValueError("Enter a four-digit year")
    return stripped


def section_order(value: list[str]) -> list[str]:
    if len(value) != len(SECTION_IDS) or set(value) != set(SECTION_IDS):
        raise ValueError("List each section exactly once")
    return value


RequiredText = Annotated[str, AfterValidator(required_text)]
HttpUrlText = Annotated[str, AfterValidator(http_url)]
OptionalHttpUrl = Annotated[str | None, AfterValidator(optional_http_url)]
AssetText = Annotated[str, AfterValidator(asset_path)]
EmailText = Annotated[str, AfterValidator(email_address)]
LocaleText = Annotated[str, AfterValidator(locale_tag)]
YearText = Annotated[str, AfterValidator(copyright_year)]
SectionOrder = Annotated[list[str], AfterValidator(section_order)]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ProfileInput(StrictModel):
    name: RequiredText
    designation: RequiredText
    introduction: RequiredText
    about: Annotated[list[RequiredText], Field(min_length=1)]
    location: RequiredText
    availableForOpportunities: bool
    availabilityLabel: RequiredText
    unavailableLabel: RequiredText
    image: AssetText
    imageAlt: RequiredText
    resumeUrl: AssetText
    resumeLabel: RequiredText
    projectsLabel: RequiredText


class SiteInput(StrictModel):
    brand: RequiredText
    title: RequiredText
    description: RequiredText
    url: HttpUrlText = "http://localhost:3000"
    locale: LocaleText = "en"
    keywords: Annotated[list[RequiredText], Field(min_length=1)]
    copyrightYear: YearText
    logo: AssetText
    sampleNotice: RequiredText | None = None


class ThemeInput(StrictModel):
    defaultMode: Literal["light", "dark", "system"] = "system"
    preset: Literal["indigo"] = "indigo"


class HomeSectionInput(StrictModel):
    id: Literal["home"]
    label: RequiredText
    enabled: bool = True


class ContentSectionInput(StrictModel):
    id: str
    label: RequiredText
    enabled: bool = True
    eyebrow: RequiredText
    title: RequiredText
    description: RequiredText


class SectionsInput(StrictModel):
    home: HomeSectionInput
    about: ContentSectionInput
    skills: ContentSectionInput
    projects: ContentSectionInput
    experience: ContentSectionInput
    education: ContentSectionInput
    contact: ContentSectionInput

    @model_validator(mode="after")
    def matches_ids(self) -> "SectionsInput":
        pairs = {
            "about": self.about,
            "skills": self.skills,
            "projects": self.projects,
            "experience": self.experience,
            "education": self.education,
            "contact": self.contact,
        }
        for section_id, section in pairs.items():
            if section.id != section_id:
                raise ValueError("List each section exactly once")
        return self


class SiteBundle(StrictModel):
    site: SiteInput
    theme: ThemeInput = ThemeInput()
    sectionOrder: SectionOrder
    sections: SectionsInput


class SocialLinkInput(StrictModel):
    label: RequiredText
    href: HttpUrlText


class SocialsInput(StrictModel):
    github: HttpUrlText
    linkedin: HttpUrlText
    email: EmailText
    additional: list[SocialLinkInput] = []


class SkillInput(StrictModel):
    name: Annotated[RequiredText, Field(max_length=200)]
    icon: Literal["code", "layout", "server", "compass"]
    items: Annotated[list[RequiredText], Field(min_length=1)]


class ProjectInput(StrictModel):
    name: Annotated[RequiredText, Field(max_length=200)]
    summary: RequiredText
    technologies: Annotated[list[RequiredText], Field(min_length=1)]
    image: Annotated[AssetText, Field(max_length=1000)]
    imageAlt: Annotated[RequiredText, Field(max_length=300)]
    liveUrl: OptionalHttpUrl = None
    repositoryUrl: OptionalHttpUrl = None


class ExperienceInput(StrictModel):
    role: Annotated[RequiredText, Field(max_length=200)]
    organization: Annotated[RequiredText, Field(max_length=200)]
    location: Annotated[RequiredText, Field(max_length=200)]
    start: Annotated[RequiredText, Field(max_length=40)]
    end: Annotated[RequiredText, Field(max_length=40)]
    summary: RequiredText
    highlights: list[RequiredText] = []


class EducationInput(StrictModel):
    credential: Annotated[RequiredText, Field(max_length=200)]
    organization: Annotated[RequiredText, Field(max_length=200)]
    location: Annotated[RequiredText, Field(max_length=200)]
    start: Annotated[RequiredText, Field(max_length=40)]
    end: Annotated[RequiredText, Field(max_length=40)]
    summary: RequiredText
