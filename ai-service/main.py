from fastapi import FastAPI #create backend application 
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv
import os


# Load environment variables from .env file
load_dotenv()

# Get Gemini API key
api_key = os.getenv("GEMINI_API_KEY")  #Ye humari secret API key read karke api_key variable mein store karega.

# Create Gemini client
client = genai.Client(api_key=api_key)#Ye Gemini se communication karne ke liye client banayega. Isi client ke through hum Gemini ko questions bhejenge.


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
# Define the structure of each previous chat message
class ChatMessage(BaseModel):
    role: str
    content: str

# Define the structure of user's chat request
class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


# Chat API to receive user's message---> ye humne starting code bnaya th jisme hum user k question k reply you asked m ques add krke return kre the as a  output
#@app.post("/chat")
#async def chat(request: ChatRequest):
#    return {
#        "reply": f"You asked: {request.message}"
#    }

# - @app.post("/chat") → User ka message kis API par aayega.
# - request → User se aaya hua data receive karega.
# - ChatRequest → Check karega ki message correct format mein hai.
# - request.message → User ka actual question access karega.

# Chat API to receive user's message
@app.post("/chat")
async def chat(request: ChatRequest):
    # Store previous conversation for Gemini - Day13 Step8
    conversation = []

    for msg in request.history:
        conversation.append({
            "role": "user" if msg.role == "user" else "model",
            "parts": [{"text": msg.content}]
        })

    # Add current user's question
    conversation.append({
        "role": "user",
        "parts": [{"text": request.message}]
    })


    # Send user's message to Gemini AI
    response = await client.aio.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=conversation,  #User ka question Gemini ko bhejna.

        # Instructions for Gemini AI to generate short answers
        config={
            "system_instruction": (
                "You are ShopGenius AI, a helpful shopping assistant. "
                "Give short, simple and clear answers. "
                "Keep answers within 80 words. "
                "Suggest a maximum of 3 products. "
                "Do not invent product prices or availability."
            )
        }
    )

    # Return AI-generated response
    return {
        "reply": response.text
    }

