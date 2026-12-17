from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_session
from app.dependencies import get_owned_portfolio
from app.documents import draft_document
from app.models import Portfolio

router = APIRouter(prefix="/api/v1", tags=["portfolio"])


@router.get("/portfolio")
def read_draft(
    portfolio: Annotated[Portfolio, Depends(get_owned_portfolio)],
    session: Annotated[Session, Depends(get_session)],
) -> dict[str, object]:
    return draft_document(session, portfolio)
