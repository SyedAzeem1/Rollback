from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
import random
import string
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'rollback-secret-key-2025')
JWT_ALGORITHM = 'HS256'

# ==================== MODELS ====================

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    referral_code: str
    referred_by: Optional[str] = None
    cash_balance: float = 1000.0  # Starting bonus
    rbc_balance: float = 0.0
    total_losses: float = 0.0
    vault_unlocked: float = 0.0
    kyc_status: str = "pending"
    daily_spins: int = 1
    last_spin_date: Optional[str] = None
    login_streak: int = 0
    last_login_date: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Transaction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # deposit, withdrawal, game_win, game_loss, rbc_conversion
    amount: float
    balance_after: float
    description: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Game(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    game_type: str  # double_or_down, skill_battle, recovery_wheel
    stake: float
    result: str  # win, loss
    payout: float
    rbc_earned: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Mission(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    mission_type: str
    description: str
    reward: float
    completed: bool = False
    progress: int = 0
    target: int = 1
    date: str = Field(default_factory=lambda: datetime.utcnow().strftime('%Y-%m-%d'))

class Referral(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    inviter_id: str
    invitee_id: str
    inviter_reward: float = 0.0
    invitee_reward: float = 25.0
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# ==================== REQUEST/RESPONSE MODELS ====================

class LoginRequest(BaseModel):
    phone: str

class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str
    referral_code: Optional[str] = None

class DepositRequest(BaseModel):
    amount: float

class GamePlayRequest(BaseModel):
    game_type: str
    stake: float

class SpinWheelRequest(BaseModel):
    pass

class WithdrawRequest(BaseModel):
    amount: float

# ==================== HELPER FUNCTIONS ====================

def serialize_doc(doc):
    """Convert MongoDB document to JSON serializable format"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(item) for item in doc]
    if isinstance(doc, dict):
        result = {}
        for key, value in doc.items():
            if key == '_id':
                continue  # Skip MongoDB _id field
            elif isinstance(value, ObjectId):
                result[key] = str(value)
            elif isinstance(value, datetime):
                result[key] = value.isoformat()
            elif isinstance(value, dict):
                result[key] = serialize_doc(value)
            elif isinstance(value, list):
                result[key] = serialize_doc(value)
            else:
                result[key] = value
        return result
    return doc

def generate_referral_code():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

def create_token(user_id: str):
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload['user_id']
        user_data = await db.users.find_one({"id": user_id})
        if not user_data:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user_data)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

async def create_transaction(user_id: str, type: str, amount: float, balance_after: float, description: str):
    transaction = Transaction(
        user_id=user_id,
        type=type,
        amount=amount,
        balance_after=balance_after,
        description=description
    )
    await db.transactions.insert_one(transaction.dict())
    return transaction

async def update_daily_missions(user_id: str, mission_type: str):
    today = datetime.utcnow().strftime('%Y-%m-%d')
    missions = await db.missions.find({"user_id": user_id, "date": today}).to_list(100)
    
    for mission in missions:
        if mission['mission_type'] == mission_type and not mission['completed']:
            new_progress = mission['progress'] + 1
            completed = new_progress >= mission['target']
            await db.missions.update_one(
                {"id": mission['id']},
                {"$set": {"progress": new_progress, "completed": completed}}
            )
            if completed:
                # Award mission reward
                user_data = await db.users.find_one({"id": user_id})
                new_rbc = user_data['rbc_balance'] + mission['reward']
                await db.users.update_one(
                    {"id": user_id},
                    {"$set": {"rbc_balance": new_rbc}}
                )

async def initialize_daily_missions(user_id: str):
    today = datetime.utcnow().strftime('%Y-%m-%d')
    existing = await db.missions.find_one({"user_id": user_id, "date": today})
    
    if not existing:
        missions = [
            Mission(user_id=user_id, mission_type="play_games", description="Play 3 games", reward=50, target=3, date=today),
            Mission(user_id=user_id, mission_type="win_games", description="Win 1 game", reward=100, target=1, date=today),
            Mission(user_id=user_id, mission_type="login", description="Login today", reward=25, target=1, progress=1, completed=True, date=today)
        ]
        for mission in missions:
            await db.missions.insert_one(mission.dict())

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/login")
async def login(request: LoginRequest):
    # Mock OTP - in production, send actual SMS
    return {"success": True, "message": "OTP sent (mock: any 6 digits work)"}

@api_router.post("/auth/verify-otp")
async def verify_otp(request: VerifyOTPRequest):
    # Mock OTP verification - accept any 6 digit code
    if len(request.otp) != 6:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Check if user exists
    user_data = await db.users.find_one({"phone": request.phone})
    
    if not user_data:
        # Create new user
        referral_code = generate_referral_code()
        user = User(
            phone=request.phone,
            referral_code=referral_code,
            referred_by=request.referral_code
        )
        await db.users.insert_one(user.dict())
        
        # Handle referral bonus
        if request.referral_code:
            inviter = await db.users.find_one({"referral_code": request.referral_code})
            if inviter:
                # Give invitee 25 RBC
                await db.users.update_one(
                    {"id": user.id},
                    {"$set": {"rbc_balance": 25.0}}
                )
                
                # Give inviter 20% of their vault
                vault_unlock = inviter['total_losses'] * 0.20
                new_rbc = inviter['rbc_balance'] + vault_unlock
                new_vault_unlocked = inviter['vault_unlocked'] + vault_unlock
                await db.users.update_one(
                    {"id": inviter['id']},
                    {"$set": {
                        "rbc_balance": new_rbc,
                        "vault_unlocked": new_vault_unlocked
                    }}
                )
                
                # Create referral record
                referral = Referral(
                    inviter_id=inviter['id'],
                    invitee_id=user.id,
                    inviter_reward=vault_unlock,
                    invitee_reward=25.0
                )
                await db.referrals.insert_one(referral.dict())
        
        user_data = user.dict()
    else:
        user = User(**user_data)
    
    # Update login streak
    today = datetime.utcnow().strftime('%Y-%m-%d')
    if user_data.get('last_login_date') != today:
        yesterday = (datetime.utcnow() - timedelta(days=1)).strftime('%Y-%m-%d')
        if user_data.get('last_login_date') == yesterday:
            new_streak = user_data.get('login_streak', 0) + 1
        else:
            new_streak = 1
        
        await db.users.update_one(
            {"phone": request.phone},
            {"$set": {
                "login_streak": new_streak,
                "last_login_date": today,
                "daily_spins": 1  # Reset daily spin
            }}
        )
    
    # Initialize daily missions
    await initialize_daily_missions(user_data['id'])
    
    token = create_token(user_data['id'])
    return {"success": True, "token": token, "user": serialize_doc(user_data)}

# ==================== USER ROUTES ====================

@api_router.get("/user/profile")
async def get_profile(user: User = Depends(get_current_user)):
    user_data = await db.users.find_one({"id": user.id})
    return serialize_doc(user_data)

@api_router.get("/user/transactions")
async def get_transactions(user: User = Depends(get_current_user)):
    transactions = await db.transactions.find({"user_id": user.id}).sort("timestamp", -1).limit(50).to_list(50)
    return serialize_doc(transactions)

# ==================== WALLET ROUTES ====================

@api_router.post("/wallet/deposit")
async def deposit(request: DepositRequest, user: User = Depends(get_current_user)):
    # Mock deposit - in production, integrate with Razorpay/Cashfree
    if request.amount < 10 or request.amount > 100000:
        raise HTTPException(status_code=400, detail="Amount must be between ₹10 and ₹100,000")
    
    new_balance = user.cash_balance + request.amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"cash_balance": new_balance}}
    )
    
    await create_transaction(
        user.id, "deposit", request.amount, new_balance,
        f"Deposited ₹{request.amount} (mock)"
    )
    
    return {"success": True, "new_balance": new_balance}

@api_router.post("/wallet/withdraw")
async def withdraw(request: WithdrawRequest, user: User = Depends(get_current_user)):
    if request.amount > user.cash_balance:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    if request.amount < 100:
        raise HTTPException(status_code=400, detail="Minimum withdrawal is ₹100")
    
    new_balance = user.cash_balance - request.amount
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"cash_balance": new_balance}}
    )
    
    await create_transaction(
        user.id, "withdrawal", -request.amount, new_balance,
        f"Withdrew ₹{request.amount} (mock - processed in 1-2 days)"
    )
    
    return {"success": True, "new_balance": new_balance}

# ==================== GAME ROUTES ====================

@api_router.post("/game/play")
async def play_game(request: GamePlayRequest, user: User = Depends(get_current_user)):
    # Validate stake
    if request.stake < 10 or request.stake > 5000:
        raise HTTPException(status_code=400, detail="Stake must be between ₹10 and ₹5,000")
    
    if request.stake > user.cash_balance:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Simulate game result (50% win rate for demo)
    is_win = random.random() > 0.5
    
    if request.game_type == "double_or_down":
        if is_win:
            payout = request.stake * 1.95
            rbc_earned = 0
            new_cash = user.cash_balance + payout
            new_rbc = user.rbc_balance
            new_losses = user.total_losses
            result = "win"
            description = f"Won ₹{payout:.2f} in Double or Down"
        else:
            payout = 0
            rbc_earned = request.stake  # 100% conversion to RBC
            new_cash = user.cash_balance - request.stake
            new_rbc = user.rbc_balance + rbc_earned
            new_losses = user.total_losses + request.stake
            result = "loss"
            description = f"Lost ₹{request.stake} - Converted to {rbc_earned} RBC"
    
    elif request.game_type == "skill_battle":
        # Skill Battle: 1v1 game
        if is_win:
            payout = request.stake * 1.8  # Winner takes ~90% of pot
            rbc_earned = 0
            new_cash = user.cash_balance + payout
            new_rbc = user.rbc_balance
            new_losses = user.total_losses
            result = "win"
            description = f"Won ₹{payout:.2f} in Skill Battle"
        else:
            payout = 0
            rbc_earned = request.stake
            new_cash = user.cash_balance - request.stake
            new_rbc = user.rbc_balance + rbc_earned
            new_losses = user.total_losses + request.stake
            result = "loss"
            description = f"Lost Skill Battle - Converted to {rbc_earned} RBC"
    else:
        raise HTTPException(status_code=400, detail="Invalid game type")
    
    # Update user
    await db.users.update_one(
        {"id": user.id},
        {"$set": {
            "cash_balance": new_cash,
            "rbc_balance": new_rbc,
            "total_losses": new_losses
        }}
    )
    
    # Create game record
    game = Game(
        user_id=user.id,
        game_type=request.game_type,
        stake=request.stake,
        result=result,
        payout=payout,
        rbc_earned=rbc_earned
    )
    await db.games.insert_one(game.dict())
    
    # Create transaction
    await create_transaction(user.id, f"game_{result}", payout if is_win else -request.stake, new_cash, description)
    
    # Update missions
    await update_daily_missions(user.id, "play_games")
    if is_win:
        await update_daily_missions(user.id, "win_games")
    
    return {
        "success": True,
        "result": result,
        "payout": payout,
        "rbc_earned": rbc_earned,
        "new_cash_balance": new_cash,
        "new_rbc_balance": new_rbc,
        "message": description
    }

@api_router.post("/game/spin-wheel")
async def spin_wheel(request: SpinWheelRequest, user: User = Depends(get_current_user)):
    # Check if user has spins available
    today = datetime.utcnow().strftime('%Y-%m-%d')
    user_data = await db.users.find_one({"id": user.id})
    
    if user_data.get('last_spin_date') == today and user_data.get('daily_spins', 0) <= 0:
        raise HTTPException(status_code=400, detail="No spins available today")
    
    # Calculate vault available for unlock
    vault_locked = user_data['total_losses'] - user_data['vault_unlocked']
    
    if vault_locked <= 0:
        raise HTTPException(status_code=400, detail="No locked RBC in vault")
    
    # Random unlock percentage (5% to 25%)
    unlock_percent = random.uniform(0.05, 0.25)
    unlock_amount = vault_locked * unlock_percent
    
    new_rbc = user_data['rbc_balance'] + unlock_amount
    new_vault_unlocked = user_data['vault_unlocked'] + unlock_amount
    new_spins = user_data.get('daily_spins', 1) - 1
    
    await db.users.update_one(
        {"id": user.id},
        {"$set": {
            "rbc_balance": new_rbc,
            "vault_unlocked": new_vault_unlocked,
            "daily_spins": new_spins,
            "last_spin_date": today
        }}
    )
    
    # Create transaction
    await create_transaction(
        user.id, "wheel_spin", unlock_amount, new_rbc,
        f"Unlocked {unlock_percent*100:.1f}% of vault ({unlock_amount:.2f} RBC)"
    )
    
    return {
        "success": True,
        "unlock_percent": unlock_percent * 100,
        "unlock_amount": unlock_amount,
        "new_rbc_balance": new_rbc,
        "vault_locked_remaining": vault_locked - unlock_amount
    }

@api_router.get("/game/history")
async def game_history(user: User = Depends(get_current_user)):
    games = await db.games.find({"user_id": user.id}).sort("timestamp", -1).limit(50).to_list(50)
    return serialize_doc(games)

# ==================== MISSION ROUTES ====================

@api_router.get("/missions/daily")
async def get_daily_missions(user: User = Depends(get_current_user)):
    today = datetime.utcnow().strftime('%Y-%m-%d')
    missions = await db.missions.find({"user_id": user.id, "date": today}).to_list(100)
    return serialize_doc(missions)

# ==================== REFERRAL ROUTES ====================

@api_router.get("/referral/stats")
async def get_referral_stats(user: User = Depends(get_current_user)):
    referrals = await db.referrals.find({"inviter_id": user.id}).to_list(100)
    total_earned = sum(r.get('inviter_reward', 0) for r in referrals)
    return {
        "referral_code": user.referral_code,
        "total_referrals": len(referrals),
        "total_earned": total_earned,
        "referrals": serialize_doc(referrals)
    }

# ==================== STATS ROUTES ====================

@api_router.get("/stats/vault")
async def get_vault_stats(user: User = Depends(get_current_user)):
    user_data = await db.users.find_one({"id": user.id})
    vault_locked = user_data['total_losses'] - user_data['vault_unlocked']
    return {
        "total_losses": user_data['total_losses'],
        "vault_unlocked": user_data['vault_unlocked'],
        "vault_locked": vault_locked,
        "rbc_balance": user_data['rbc_balance'],
        "unlock_percentage": (user_data['vault_unlocked'] / user_data['total_losses'] * 100) if user_data['total_losses'] > 0 else 0
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
