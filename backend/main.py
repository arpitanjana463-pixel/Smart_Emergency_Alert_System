import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware import Middleware

from auth_routes import router as auth_router
from config import CORS_ORIGINS, FRONTEND_DIR, UPLOAD_DIR
from db import init_db
from ml_utils import load_model
from monitoring_routes import create_monitoring_router

cors_middleware = [
    Middleware(
        CORSMiddleware,
        allow_origins=CORS_ORIGINS if CORS_ORIGINS != ["*"] else ["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
]

app = FastAPI(middleware=cors_middleware)

os.makedirs(UPLOAD_DIR, exist_ok=True)
if not os.path.isdir(FRONTEND_DIR):
    raise RuntimeError(f"Frontend directory does not exist: {FRONTEND_DIR}")

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/frontend", StaticFiles(directory=FRONTEND_DIR), name="frontend")

init_db()
model = load_model()

app.include_router(auth_router)
app.include_router(create_monitoring_router(model))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8001)
