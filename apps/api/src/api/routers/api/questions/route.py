import json

from fastapi import APIRouter, HTTPException
from mistralai.client.errors import MistralError, NoResponseError
from pydantic import BaseModel, Field
from utils.mistral import (
    CallerNotAuthenticatedError,
    MistralNotConfiguredError,
    caller_mistral_client,
)

QUESTION_COUNT = 8
MODEL = "mistral-medium-latest"
PROMPT = """
Génère exactement 8 questions scientifiques appliquées à la vie de tous les jours.
Le public va du collège à l'ingénieur : adapte la difficulté sans rendre les questions ambiguës.
Chaque question doit avoir une réponse unique et vérifiable, avec une réponse courte et une explication claire en français.
Évite les questions sans réponse unique, les fausses prémisses et les sujets sans lien avec le quotidien.
Les exemples suivants indiquent seulement le style, ne les recopie pas :
- « Peut-on voir l'Inde depuis la Tour Eiffel ? » : non, à cause de la courbure de la Terre.
- « On a 36 salades, 20 tomates et 28 oignons. Combien de kebabs identiques maximum peut-on faire sans gaspillage ? » : 4, par décomposition en facteurs premiers.
Retourne uniquement un objet JSON valide, sans markdown, avec cette forme :
{"questions":[{"question":"...","answer":"...","explanation":"..."}]}
"""

router = APIRouter()


class Question(BaseModel):
    question: str = Field(min_length=1, description="La question posée")
    answer: str = Field(min_length=1, description="La réponse courte")
    explanation: str = Field(min_length=1, description="L'explication en français")


class QuestionSeries(BaseModel):
    questions: list[Question] = Field(
        min_length=QUESTION_COUNT,
        max_length=QUESTION_COUNT,
        description="La série de questions",
    )


def _parse_series(content: str) -> QuestionSeries:
    return QuestionSeries.model_validate(json.loads(content))


def _generate_series() -> QuestionSeries:
    response = caller_mistral_client().chat.complete(
        model=MODEL,
        messages=[{"role": "user", "content": PROMPT}],
        response_format={"type": "json_object"},
    )
    content = response.choices[0].message.content
    if not isinstance(content, str):
        raise TypeError("Invalid model content")
    return _parse_series(content)


@router.post("", operation_id="generate_questions", summary="Générer des questions quotidiennes")
def generate_questions() -> QuestionSeries:
    try:
        return _generate_series()
    except CallerNotAuthenticatedError as error:
        raise HTTPException(status_code=401, detail="Connexion requise.") from error
    except MistralNotConfiguredError as error:
        raise HTTPException(
            status_code=503,
            detail="La génération est indisponible pour le moment.",
        ) from error
    except (MistralError, NoResponseError, ValueError, TypeError, IndexError, AttributeError) as error:
        raise HTTPException(
            status_code=502,
            detail="Impossible de générer les questions. Réessaie.",
        ) from error
