from datetime import date
from typing import Any, Optional

import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel

from app.services.auth import verify_jwt
from app.services import supabase


class ApplicationCreate(BaseModel):
    company: str
    position: str
    status: str
    application_date: Optional[date] = None
    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    position: Optional[str] = None
    status: Optional[str] = None
    application_date: Optional[date] = None
    notes: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: str
    user_id: str
    company: str
    position: str
    status: str
    application_date: Optional[str] = None
    notes: Optional[str] = None
    created_at: str
    updated_at: str

router = APIRouter()


async def get_user_id(authorization: Optional[str] = Header(None)) -> str:
    if authorization is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authorization header",
        )
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header",
        )
    payload = verify_jwt(token)
    if "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid token payload")
    return payload["sub"]


@router.get("/applications")
async def list_applications(
    user_id: str = Depends(get_user_id),
) -> list[dict[str, Any]]:
    return await supabase.list_applications(user_id)


@router.get("/applications/{app_id}")
async def get_application(
    app_id: str,
    user_id: str = Depends(get_user_id),
) -> dict[str, Any]:
    try:
        return await supabase.get_application(app_id, user_id)
    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )


@router.post("/applications", status_code=status.HTTP_201_CREATED)
async def create_application(
    body: ApplicationCreate,
    user_id: str = Depends(get_user_id),
) -> dict[str, Any]:
    return await supabase.create_application(body.model_dump(), user_id)


@router.put("/applications/{app_id}")
async def update_application(
    app_id: str,
    body: ApplicationUpdate,
    user_id: str = Depends(get_user_id),
) -> dict[str, Any]:
    try:
        return await supabase.update_application(app_id, body.model_dump(exclude_unset=True), user_id)
    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )


@router.delete("/applications/{app_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_application(
    app_id: str,
    user_id: str = Depends(get_user_id),
) -> None:
    try:
        await supabase.delete_application(app_id, user_id)
    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found",
        )
