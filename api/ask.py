import os
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from tavily import TavilyClient

load_dotenv()

API_KEY = os.getenv("TAVILY_API_KEY")
if not API_KEY:
    # Do not crash import so Vercel can still show a useful error.
    tavily = None
else:
    tavily = TavilyClient(api_key=API_KEY)

app = FastAPI(title="Ask Osho API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QuestionRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class Source(BaseModel):
    title: str
    url: str
    content: str = ""
    score: float | None = None


class AnswerResponse(BaseModel):
    question: str
    answer: str
    sources: List[Source]


def build_search_query(question: str) -> str:
    return (
        f"Osho {question} "
        "Osho teachings philosophy awareness meditation consciousness "
        "love fear mind"
    )


@app.get("/")
def root():
    return {"status": "ok", "message": "Ask Osho API is running on Vercel"}


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "tavily_configured": bool(API_KEY),
    }


@app.post("/api/ask", response_model=AnswerResponse)
def ask(request: QuestionRequest):
    if tavily is None:
        raise HTTPException(
            status_code=500,
            detail="TAVILY_API_KEY is not configured in Vercel."
        )

    question = request.question.strip()

    try:
        response = tavily.search(
            query=build_search_query(question),
            search_depth="advanced",
            max_results=6,
            include_answer=False,
        )

        results = response.get("results", [])

        sources = [
            Source(
                title=item.get("title", "Source"),
                url=item.get("url", ""),
                content=item.get("content", ""),
                score=item.get("score"),
            )
            for item in results
            if item.get("url")
        ]

        if not sources:
            answer = (
                "I could not find sufficiently relevant Osho-related "
                "material for this question. Please try asking it another way."
            )
        else:
            evidence = "\n\n".join(
                f"Source: {s.title}\n{s.content[:1000]}"
                for s in sources[:4]
            )

            answer = (
                f"Your question: {question}\n\n"
                "The following Osho-related material was found on the web. "
                "Rather than presenting an invented quotation as Osho's words, "
                "this answer summarizes the retrieved material:\n\n"
                f"{evidence}\n\n"
                "This is a search-grounded summary, not a direct quotation. "
                "Please open the source links below to verify the original context."
            )

        return AnswerResponse(
            question=question,
            answer=answer,
            sources=sources,
        )

    except Exception as exc:
        print(f"Tavily error: {exc}")
        raise HTTPException(
            status_code=502,
            detail=f"Tavily search failed: {type(exc).__name__}"
        ) from exc
