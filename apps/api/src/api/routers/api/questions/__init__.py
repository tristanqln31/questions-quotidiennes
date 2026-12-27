from fastapi import Depends, HTTPException, params
from utils.mistral import CallerNotAuthenticatedError, caller_credentials


def require_caller() -> None:
    try:
        credentials = caller_credentials()
    except CallerNotAuthenticatedError as error:
        raise HTTPException(status_code=401, detail="Connexion requise.") from error
    if credentials is None:
        raise HTTPException(status_code=401, detail="Connexion requise.")


dependencies: tuple[params.Depends, ...] = (Depends(require_caller),)
