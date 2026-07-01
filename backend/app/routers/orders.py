from fastapi import APIRouter
from app.database import supabase

router = APIRouter()

@router.post("/orders")
def create_order(data: dict):
    result = supabase.table("orders").insert(data).execute()
    return result.data

@router.get("/orders/{restaurant_id}")
def get_orders(restaurant_id: str):
    result = supabase.table("orders").select("*").eq("restaurant_id", restaurant_id).order("created_at", desc=True).execute()
    return result.data

@router.patch("/orders/{order_id}")
def update_order_status(order_id: str, data: dict):
    result = supabase.table("orders").update(data).eq("id", order_id).execute()
    return result.data