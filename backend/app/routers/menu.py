from fastapi import APIRouter
from app.database import supabase

router = APIRouter()

@router.post("/categories")
def create_category(data: dict):
    result = supabase.table("menu_categories").insert(data).execute()
    return result.data

@router.get("/categories/{restaurant_id}")
def get_categories(restaurant_id: str):
    result = supabase.table("menu_categories").select("*").eq("restaurant_id", restaurant_id).execute()
    return result.data

@router.post("/items")
def create_item(data: dict):
    result = supabase.table("menu_items").insert(data).execute()
    return result.data

@router.get("/items/{category_id}")
def get_items(category_id: str):
    result = supabase.table("menu_items").select("*").eq("category_id", category_id).execute()
    return result.data

@router.delete("/items/{item_id}")
def delete_item(item_id: str):
    result = supabase.table("menu_items").delete().eq("id", item_id).execute()
    return {"message": "Item deleted"}