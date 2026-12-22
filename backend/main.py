from pathlib import Path
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from resume_parser import read_pdf, parse_resume, answer_resume_question

BASE_DIR = Path(__file__).parent
PDF_PATH = BASE_DIR / "AdityaNEWDev.pdf"
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="HireAI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str


def check_pdf():
    if not PDF_PATH.exists():
        raise HTTPException(status_code=404, detail="Resume PDF not found")


@app.get("/parsed")
def parsed():
    check_pdf()
    data = parse_resume(read_pdf(PDF_PATH))
    return {"message": "Resume parsed successfully", "data": data}


@app.get("/profile")
def profile():
    return {"message": "This is the Profile page"}


@app.get("/about")
def about():
    return {"message": "This is the About page"}


@app.post("/chat")
def chat(request: ChatRequest):
    check_pdf()
    answer = answer_resume_question(request.question, read_pdf(PDF_PATH))
    return {"answer": answer}


@app.get("/resume/pdf")
def get_resume_pdf():
    check_pdf()
    return FileResponse(
        PDF_PATH,
        media_type="application/pdf",
        filename="AdityaNEWDev.pdf",
        content_disposition_type="inline",
    )


# Ye sabse end mein hi rehna chahiye
if STATIC_DIR.exists():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")