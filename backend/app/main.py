from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from .database import engine, Base
from . import models
from .routes import router

load_dotenv()

app = FastAPI(title="EDGE Sports Intelligence")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
app.include_router(router, prefix="/api")

@app.get("/")
def root():
    return {"status": "EDGE Sports Intelligence API"}
