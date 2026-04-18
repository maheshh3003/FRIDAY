import os
import json
from fastapi import APIRouter, Request
from fastapi.responses import RedirectResponse
from google_auth_oauthlib.flow import Flow

router = APIRouter(prefix="/auth", tags=["auth"])

SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/calendar.readonly"
]

def get_client_config():
    # Fetch from environment variables populated by python-dotenv
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/auth/callback")
    
    if not client_id or not client_secret:
        raise ValueError("Google Credentials missing from .env")

    return {
        "web": {
            "client_id": client_id,
            "project_id": "personal-ops",
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
            "client_secret": client_secret,
            "redirect_uris": [redirect_uri]
        }
    }

# Very simple in-memory session to preserve PKCE code_verifier
oauth_flows = {}

@router.get("/login")
def login():
    try:
        config = get_client_config()
    except ValueError as e:
        return {"error": str(e)}
        
    flow = Flow.from_client_config(
        config,
        scopes=SCOPES,
        redirect_uri=config["web"]["redirect_uris"][0]
    )
    
    # offline access type gives us a refresh token
    authorization_url, state = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true',
        prompt='consent'
    )
    
    # Save the flow instance to retain the PKCE code_verifier for the callback
    oauth_flows[state] = flow
    
    return RedirectResponse(authorization_url)

@router.get("/callback")
def callback(request: Request):
    state = request.query_params.get("state")
    code = request.query_params.get("code")
    
    if not code:
        return {"error": "Missing authorization code"}
        
    if not state or state not in oauth_flows:
        return {"error": "State mismatch or session expired. Please hit /auth/login again."}
        
    # Retrieve the exact Flow instance that generated the authorization URL
    flow = oauth_flows.pop(state)
    
    # We must ensure the URL protocol matches what Google expects (http://localhost:8000)
    # Sometimes internal proxies show up as 127.0.0.1 which throws an OAuth Error.
    authorization_response = str(request.url).replace("http://127.0.0.1:8000", "http://localhost:8000")
    
    # Oauthlib requires https for everything unless it's explicitly localhost running locally,
    # Let's mock the environment check just in case for development
    os.environ['OAUTHLIB_INSECURE_TRANSPORT'] = '1'
    
    flow.fetch_token(authorization_response=authorization_response)
    credentials = flow.credentials
    
    # Save the credentials to a file for persistent backend access
    creds_data = {
        "token": credentials.token,
        "refresh_token": credentials.refresh_token,
        "token_uri": credentials.token_uri,
        "client_id": credentials.client_id,
        "client_secret": credentials.client_secret,
        "scopes": credentials.scopes
    }
    
    with open("token.json", "w") as token_file:
        json.dump(creds_data, token_file)
        
    return {"message": "Authentication successful! Tokens saved securely. You can close this window."}

@router.get("/status")
def auth_status():
    if os.path.exists("token.json"):
        return {"authenticated": True}
    return {"authenticated": False}
