from fastapi import APIRouter

router = APIRouter()

@router.get("/{token}")
def get_signing_info(token: str):
    # Implement signing page data
    return {"success": True, "message": "Signing endpoint ready"}
