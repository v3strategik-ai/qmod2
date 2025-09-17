from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import requests
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="modQ - Modular Quantum Business Intelligence", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer(auto_error=False)

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    picture: Optional[str] = None
    role: str = "employee"  # admin or employee
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Lead(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    company: Optional[str] = None
    phone: Optional[str] = None
    status: str = "new"  # new, contacted, qualified, proposal, closed-won, closed-lost
    value: Optional[float] = None
    source: Optional[str] = None
    assigned_to: Optional[str] = None  # user_id
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_by: str  # user_id

class LeadCreate(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = None
    phone: Optional[str] = None
    status: str = "new"
    value: Optional[float] = None
    source: Optional[str] = None
    notes: Optional[str] = None

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    company: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[str] = None
    value: Optional[float] = None
    source: Optional[str] = None
    assigned_to: Optional[str] = None
    notes: Optional[str] = None

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    message: str
    response: str
    session_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class AuthResponse(BaseModel):
    user: User
    session_token: str

# Helper Functions
async def get_current_user(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    """Get current user from session token in cookies or Authorization header"""
    session_token = None
    
    # First try to get from cookies
    session_token = request.cookies.get("session_token")
    
    # Fallback to Authorization header
    if not session_token and credentials:
        session_token = credentials.credentials
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session in database
    session = await db.user_sessions.find_one({"session_token": session_token})
    if not session or session["expires_at"] < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user = await db.users.find_one({"id": session["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user)

async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Ensure current user is admin"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# Initialize AI Chat
def get_ai_chat(user_id: str, session_id: str = None):
    """Initialize AI chat for user"""
    if not session_id:
        session_id = f"modq_{user_id}_{uuid.uuid4()}"
    
    return LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=session_id,
        system_message="You are an AI copilot for modQ CRM. Help users with lead management, analysis, and business insights. Be professional and provide actionable advice."
    ).with_model("openai", "gpt-4o")

# Routes
@api_router.get("/")
async def root():
    return {"message": "modQ API - Modular Quantum Business Intelligence"}

# Authentication routes
@api_router.post("/auth/session", response_model=AuthResponse)
async def create_session(request: Request, response: Response):
    """Process session_id from Emergent Auth and create user session"""
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    try:
        # Get user data from Emergent Auth
        auth_response = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        auth_response.raise_for_status()
        user_data = auth_response.json()
        
        # Check if user exists, create if not
        existing_user = await db.users.find_one({"email": user_data["email"]})
        if existing_user:
            user = User(**existing_user)
        else:
            # Create new user - first user is admin
            user_count = await db.users.count_documents({})
            user = User(
                email=user_data["email"],
                name=user_data["name"],
                picture=user_data.get("picture"),
                role="admin" if user_count == 0 else "employee"
            )
            await db.users.insert_one(user.dict())
        
        # Create session
        session_token = user_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        user_session = UserSession(
            user_id=user.id,
            session_token=session_token,
            expires_at=expires_at
        )
        await db.user_sessions.insert_one(user_session.dict())
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            max_age=7 * 24 * 60 * 60,  # 7 days
            httponly=True,
            secure=True,
            samesite="none",
            path="/"
        )
        
        return AuthResponse(user=user, session_token=session_token)
        
    except requests.RequestException as e:
        raise HTTPException(status_code=400, detail="Invalid session ID")

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: User = Depends(get_current_user)):
    """Logout user and clear session"""
    # Delete all sessions for user
    await db.user_sessions.delete_many({"user_id": current_user.id})
    
    # Clear cookie
    response.delete_cookie(key="session_token", path="/")
    
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me", response_model=User)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user info"""
    return current_user

# Lead Management Routes
@api_router.post("/leads", response_model=Lead)
async def create_lead(lead_data: LeadCreate, current_user: User = Depends(get_current_user)):
    """Create a new lead"""
    lead = Lead(**lead_data.dict(), created_by=current_user.id)
    await db.leads.insert_one(lead.dict())
    return lead

@api_router.get("/leads", response_model=List[Lead])
async def get_leads(current_user: User = Depends(get_current_user)):
    """Get all leads (admin) or assigned leads (employee)"""
    if current_user.role == "admin":
        leads = await db.leads.find().to_list(1000)
    else:
        leads = await db.leads.find({"assigned_to": current_user.id}).to_list(1000)
    
    return [Lead(**lead) for lead in leads]

@api_router.get("/leads/{lead_id}", response_model=Lead)
async def get_lead(lead_id: str, current_user: User = Depends(get_current_user)):
    """Get specific lead"""
    lead = await db.leads.find_one({"id": lead_id})
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Check permissions
    if current_user.role != "admin" and lead["assigned_to"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return Lead(**lead)

@api_router.put("/leads/{lead_id}", response_model=Lead)
async def update_lead(lead_id: str, lead_update: LeadUpdate, current_user: User = Depends(get_current_user)):
    """Update lead"""
    lead = await db.leads.find_one({"id": lead_id})
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Check permissions
    if current_user.role != "admin" and lead["assigned_to"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Update lead
    update_data = {k: v for k, v in lead_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.leads.update_one({"id": lead_id}, {"$set": update_data})
    
    updated_lead = await db.leads.find_one({"id": lead_id})
    return Lead(**updated_lead)

@api_router.delete("/leads/{lead_id}")
async def delete_lead(lead_id: str, current_user: User = Depends(get_admin_user)):
    """Delete lead (admin only)"""
    result = await db.leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    return {"message": "Lead deleted successfully"}

# AI Copilot Routes
@api_router.post("/ai/chat")
async def chat_with_ai(chat_request: ChatRequest, current_user: User = Depends(get_current_user)):
    """Chat with AI copilot"""
    try:
        # Initialize AI chat
        ai_chat = get_ai_chat(current_user.id, chat_request.session_id)
        
        # Enhance prompt with CRM context
        enhanced_prompt = f"""
        User: {current_user.name} ({current_user.role})
        Message: {chat_request.message}
        
        Context: This is a CRM system. The user might ask about leads, sales processes, or business insights.
        """
        
        # Send message to AI
        user_message = UserMessage(text=enhanced_prompt)
        response = await ai_chat.send_message(user_message)
        
        # Save chat history
        chat_message = ChatMessage(
            user_id=current_user.id,
            message=chat_request.message,
            response=response,
            session_id=chat_request.session_id or f"modq_{current_user.id}_{uuid.uuid4()}"
        )
        await db.chat_messages.insert_one(chat_message.dict())
        
        return {"response": response, "session_id": chat_message.session_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

@api_router.get("/ai/chat/history/{session_id}")
async def get_chat_history(session_id: str, current_user: User = Depends(get_current_user)):
    """Get chat history for session"""
    chat_history = await db.chat_messages.find({
        "session_id": session_id,
        "user_id": current_user.id
    }).sort("created_at", 1).to_list(100)
    
    return [ChatMessage(**msg) for msg in chat_history]

# Analytics Routes
@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(current_user: User = Depends(get_current_user)):
    """Get dashboard analytics"""
    if current_user.role == "admin":
        # Admin sees all data
        total_leads = await db.leads.count_documents({})
        leads_by_status = await db.leads.aggregate([
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]).to_list(None)
        total_value = await db.leads.aggregate([
            {"$group": {"_id": None, "total": {"$sum": "$value"}}}
        ]).to_list(None)
    else:
        # Employee sees only assigned data
        total_leads = await db.leads.count_documents({"assigned_to": current_user.id})
        leads_by_status = await db.leads.aggregate([
            {"$match": {"assigned_to": current_user.id}},
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]).to_list(None)
        total_value = await db.leads.aggregate([
            {"$match": {"assigned_to": current_user.id}},
            {"$group": {"_id": None, "total": {"$sum": "$value"}}}
        ]).to_list(None)
    
    return {
        "total_leads": total_leads,
        "leads_by_status": {item["_id"]: item["count"] for item in leads_by_status},
        "total_value": total_value[0]["total"] if total_value else 0,
        "user_role": current_user.role
    }

# Admin Routes
@api_router.get("/admin/users", response_model=List[User])
async def get_all_users(current_user: User = Depends(get_admin_user)):
    """Get all users (admin only)"""
    users = await db.users.find().to_list(1000)
    return [User(**user) for user in users]

@api_router.put("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role: str, current_user: User = Depends(get_admin_user)):
    """Update user role (admin only)"""
    if role not in ["admin", "employee"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    result = await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User role updated successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Create mock data on startup
@app.on_event("startup")
async def create_mock_data():
    """Create mock data for demonstration"""
    try:
        # Check if we already have data
        existing_leads = await db.leads.count_documents({})
        if existing_leads > 0:
            return
        
        # Create mock leads
        mock_leads = [
            {
                "id": str(uuid.uuid4()),
                "name": "John Smith",
                "email": "john.smith@techcorp.com",
                "company": "TechCorp Industries",
                "phone": "+1-555-0123",
                "status": "qualified",
                "value": 25000.0,
                "source": "website",
                "notes": "Interested in enterprise solution",
                "created_by": "system",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Sarah Johnson",
                "email": "s.johnson@innovate.com",
                "company": "Innovate Solutions",
                "phone": "+1-555-0124",
                "status": "new",
                "value": 15000.0,
                "source": "referral",
                "notes": "Referral from existing client",
                "created_by": "system",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Michael Chen",
                "email": "m.chen@globaldynamics.com",
                "company": "Global Dynamics",
                "phone": "+1-555-0125",
                "status": "proposal",
                "value": 50000.0,
                "source": "cold_email",
                "notes": "Reviewing our proposal for Q2 implementation",
                "created_by": "system",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Emily Rodriguez",
                "email": "e.rodriguez@startupventures.com",
                "company": "Startup Ventures",
                "phone": "+1-555-0126",
                "status": "contacted",
                "value": 8000.0,
                "source": "social_media",
                "notes": "Initial demo scheduled for next week",
                "created_by": "system",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            },
            {
                "id": str(uuid.uuid4()),
                "name": "David Wilson",
                "email": "d.wilson@megacorp.com",
                "company": "MegaCorp Ltd",
                "phone": "+1-555-0127",
                "status": "closed-won",
                "value": 75000.0,
                "source": "trade_show",
                "notes": "Signed contract for annual subscription",
                "created_by": "system",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            }
        ]
        
        await db.leads.insert_many(mock_leads)
        logger.info("Mock data created successfully")
        
    except Exception as e:
        logger.error(f"Error creating mock data: {e}")