"""Version 1 API router aggregation."""

from fastapi import APIRouter

from app.api.v1.routes import admin, enquiries, health

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(enquiries.router)
api_router.include_router(admin.router)
