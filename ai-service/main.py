
from fastapi import FastAPI #create backend application 
from pydantic import BaseModel
# Create our FastAPI application
app = FastAPI(
    title="ShopGenius AI Service",
    description="AI-powered shopping assistant backend",
    version="1.0.0"
)

# Health check endpoint
@app.get("/health") #This tells FastAPI to execute the function below whenever a GET request reaches /health
async def health_check():#async func
    return {
        "status": "success",
        "message": "ShopGenius AI service is running"
    }

# Root endpoint
@app.get("/")
async def root():

    return {
        "message": "Welcome to ShopGenius AI"
    }

 # Define the structure of user's chat request
class ChatRequest(BaseModel):
    message: str

# Chat API to receive user's message
@app.post("/chat")
async def chat(request: ChatRequest):
    return {
        "reply": f"You asked: {request.message}"
    }

# - @app.post("/chat") → User ka message kis API par aayega.
# - request → User se aaya hua data receive karega.
# - ChatRequest → Check karega ki message correct format mein hai.
# - request.message → User ka actual question access karega.