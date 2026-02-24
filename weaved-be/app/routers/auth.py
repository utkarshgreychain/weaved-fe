from fastapi import APIRouter, Depends

from app.dependencies.auth import get_current_user

router = APIRouter(tags=["auth"])


@router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)) -> dict:
    """Return the authenticated user's profile info from JWT claims."""
    return {
        "id": user.get("sub"),
        "email": user.get("email"),
        "role": user.get("role"),
    }
