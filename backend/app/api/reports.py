from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user

router = APIRouter()

@router.get("/my-activity")
def my_activity(current_user = Depends(get_current_user)):
    # Implement activity report
    return {"success": True, "data": {}}
