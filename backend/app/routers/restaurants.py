from fastapi import APIRouter
from app.database import supabase

router = APIRouter()

@router.post("/restaurants")
def create_restaurant(data: dict):
    result = supabase.table("restaurants").insert(data).execute()
    return result.data

@router.get("/restaurants")
def get_restaurants():
    result = supabase.table("restaurants").select("*").execute()
    return result.data

@router.get("/restaurants/{slug}")
def get_restaurant(slug: str):
    result = supabase.table("restaurants").select("*").eq("slug", slug).execute()
    return result.data[0] if result.data else {"error": "Not found"}