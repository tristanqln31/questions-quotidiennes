import json
from collections.abc import Iterator
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from api.routers.api.questions import route as questions_module
from api.routers.api.questions.route import QUESTION_COUNT
from conftest import build_app
from fastapi.testclient import TestClient
from utils.mistral import CallerCredentials, install_caller_credentials


@pytest.fixture(autouse=True)
def authenticated_caller() -> Iterator[None]:
    install_caller_credentials(
        lambda: CallerCredentials(server_url="https://gateway.test", token="test-token")
    )
    yield
    install_caller_credentials(None)


@pytest.fixture
def client() -> TestClient:
    return TestClient(build_app())


def series_payload(count: int = QUESTION_COUNT) -> str:
    return json.dumps(
        {
            "questions": [
                {
                    "question": f"Question {index} ?",
                    "answer": f"Réponse {index}",
                    "explanation": f"Explication {index}",
                }
                for index in range(count)
            ]
        }
    )


def completion(content: str) -> SimpleNamespace:
    return SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )


def mock_model(monkeypatch: pytest.MonkeyPatch, content: str) -> Mock:
    model = Mock()
    model.chat.complete.return_value = completion(content)
    monkeypatch.setattr(questions_module, "caller_mistral_client", lambda: model)
    return model


def test_generates_a_valid_series(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    model = mock_model(monkeypatch, series_payload())

    response = client.post("/api/questions")

    assert response.status_code == 200
    assert len(response.json()["questions"]) == QUESTION_COUNT
    call = model.chat.complete.call_args.kwargs
    assert call["response_format"] == {"type": "json_object"}
    assert "vie de tous les jours" in call["messages"][0]["content"]


@pytest.mark.parametrize(
    "content",
    [
        "not json",
        series_payload(QUESTION_COUNT - 1),
        json.dumps({"questions": [{"question": "Incomplete"}]}),
    ],
)
def test_rejects_invalid_model_output(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, content: str
) -> None:
    mock_model(monkeypatch, content)

    response = client.post("/api/questions")

    assert response.status_code == 502
    assert response.json()["detail"] == "Impossible de générer les questions. Réessaie."


def test_requires_a_signed_in_caller(client: TestClient) -> None:
    install_caller_credentials(None)

    response = client.post("/api/questions")

    assert response.status_code == 401
    assert response.json()["detail"] == "Connexion requise."
