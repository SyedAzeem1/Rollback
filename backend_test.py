#!/usr/bin/env python3
"""
RollBack MVP Backend API Testing Suite
Tests all backend endpoints comprehensively
"""

import requests
import json
import time
import random
from datetime import datetime

# Configuration
BASE_URL = "https://playwithsafety.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

class RollBackTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS.copy()
        self.test_users = []
        self.auth_tokens = {}
        self.test_results = []
        
    def log_test(self, test_name, success, message, details=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def make_request(self, method, endpoint, data=None, auth_token=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        headers = self.headers.copy()
        
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"
        
        try:
            if method == "GET":
                response = requests.get(url, headers=headers, timeout=30)
            elif method == "POST":
                response = requests.post(url, headers=headers, json=data, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            return response
        except requests.exceptions.RequestException as e:
            return None, str(e)
    
    def test_auth_flow(self):
        """Test authentication endpoints"""
        print("\n=== Testing Authentication Flow ===")
        
        # Test 1: Login with phone number
        phone_numbers = ["9876543210", "9876543211", "9876543212"]
        
        for i, phone in enumerate(phone_numbers):
            response = self.make_request("POST", "/auth/login", {"phone": phone})
            
            if response and response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_test(f"Login Phone {phone}", True, "OTP request successful")
                else:
                    self.log_test(f"Login Phone {phone}", False, "Login failed", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"Login Phone {phone}", False, "Login request failed", error_msg)
        
        # Test 2: Verify OTP (new users)
        for i, phone in enumerate(phone_numbers):
            otp_data = {"phone": phone, "otp": "123456"}
            
            # First user gets referral code from second user (if exists)
            if i == 0 and len(phone_numbers) > 1:
                # We'll set referral after creating second user
                pass
            
            response = self.make_request("POST", "/auth/verify-otp", otp_data)
            
            if response and response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("token"):
                    user_data = data.get("user", {})
                    self.auth_tokens[phone] = data["token"]
                    self.test_users.append({
                        "phone": phone,
                        "user_id": user_data.get("id"),
                        "referral_code": user_data.get("referral_code"),
                        "token": data["token"]
                    })
                    self.log_test(f"OTP Verify {phone}", True, f"User created/logged in, token received")
                else:
                    self.log_test(f"OTP Verify {phone}", False, "OTP verification failed", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"OTP Verify {phone}", False, "OTP verification request failed", error_msg)
        
        # Test 3: Test referral signup (create new user with referral code)
        if len(self.test_users) >= 2:
            referral_code = self.test_users[1]["referral_code"]
            referral_phone = "9876543213"
            
            # Login first
            response = self.make_request("POST", "/auth/login", {"phone": referral_phone})
            if response and response.status_code == 200:
                # Verify with referral code
                otp_data = {
                    "phone": referral_phone,
                    "otp": "123456",
                    "referral_code": referral_code
                }
                
                response = self.make_request("POST", "/auth/verify-otp", otp_data)
                if response and response.status_code == 200:
                    data = response.json()
                    if data.get("success"):
                        user_data = data.get("user", {})
                        self.auth_tokens[referral_phone] = data["token"]
                        self.test_users.append({
                            "phone": referral_phone,
                            "user_id": user_data.get("id"),
                            "referral_code": user_data.get("referral_code"),
                            "token": data["token"],
                            "referred_by": referral_code
                        })
                        self.log_test("Referral Signup", True, f"User signed up with referral code {referral_code}")
                    else:
                        self.log_test("Referral Signup", False, "Referral signup failed", data)
                else:
                    self.log_test("Referral Signup", False, "Referral OTP verification failed", response.text if response else "No response")
    
    def test_user_profile(self):
        """Test user profile endpoints"""
        print("\n=== Testing User Profile & Data ===")
        
        if not self.test_users:
            self.log_test("User Profile", False, "No authenticated users available")
            return
        
        for user in self.test_users[:2]:  # Test first 2 users
            token = user["token"]
            phone = user["phone"]
            
            # Test profile endpoint
            response = self.make_request("GET", "/user/profile", auth_token=token)
            if response and response.status_code == 200:
                data = response.json()
                required_fields = ["id", "phone", "referral_code", "cash_balance", "rbc_balance"]
                if all(field in data for field in required_fields):
                    self.log_test(f"Profile {phone}", True, f"Profile data retrieved successfully")
                else:
                    missing = [f for f in required_fields if f not in data]
                    self.log_test(f"Profile {phone}", False, f"Missing fields: {missing}", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"Profile {phone}", False, "Profile request failed", error_msg)
            
            # Test transactions endpoint
            response = self.make_request("GET", "/user/transactions", auth_token=token)
            if response and response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(f"Transactions {phone}", True, f"Retrieved {len(data)} transactions")
                else:
                    self.log_test(f"Transactions {phone}", False, "Invalid transactions format", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"Transactions {phone}", False, "Transactions request failed", error_msg)
    
    def test_wallet_operations(self):
        """Test wallet deposit and withdraw"""
        print("\n=== Testing Wallet Operations ===")
        
        if not self.test_users:
            self.log_test("Wallet Operations", False, "No authenticated users available")
            return
        
        user = self.test_users[0]
        token = user["token"]
        phone = user["phone"]
        
        # Test deposits
        deposit_amounts = [10, 500, 5000]
        for amount in deposit_amounts:
            response = self.make_request("POST", "/wallet/deposit", {"amount": amount}, auth_token=token)
            if response and response.status_code == 200:
                data = response.json()
                if data.get("success") and "new_balance" in data:
                    self.log_test(f"Deposit ₹{amount}", True, f"Deposit successful, new balance: ₹{data['new_balance']}")
                else:
                    self.log_test(f"Deposit ₹{amount}", False, "Deposit failed", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"Deposit ₹{amount}", False, "Deposit request failed", error_msg)
        
        # Test invalid deposit
        response = self.make_request("POST", "/wallet/deposit", {"amount": 5}, auth_token=token)
        if response and response.status_code == 400:
            self.log_test("Invalid Deposit", True, "Correctly rejected deposit below minimum")
        else:
            self.log_test("Invalid Deposit", False, "Should reject deposits below ₹10", response.text if response else "No response")
        
        # Test withdrawal (valid)
        response = self.make_request("POST", "/wallet/withdraw", {"amount": 100}, auth_token=token)
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success"):
                self.log_test("Withdraw ₹100", True, f"Withdrawal successful, new balance: ₹{data.get('new_balance')}")
            else:
                self.log_test("Withdraw ₹100", False, "Withdrawal failed", data)
        else:
            error_msg = response.text if response else "Connection failed"
            self.log_test("Withdraw ₹100", False, "Withdrawal request failed", error_msg)
        
        # Test insufficient balance withdrawal
        response = self.make_request("POST", "/wallet/withdraw", {"amount": 100000}, auth_token=token)
        if response and response.status_code == 400:
            self.log_test("Insufficient Balance Withdraw", True, "Correctly rejected withdrawal with insufficient balance")
        else:
            self.log_test("Insufficient Balance Withdraw", False, "Should reject withdrawal with insufficient balance", response.text if response else "No response")
    
    def test_game_mechanics(self):
        """Test game playing endpoints"""
        print("\n=== Testing Game Mechanics ===")
        
        if not self.test_users:
            self.log_test("Game Mechanics", False, "No authenticated users available")
            return
        
        user = self.test_users[0]
        token = user["token"]
        phone = user["phone"]
        
        # Test Double or Down game
        game_types = ["double_or_down", "skill_battle"]
        stakes = [10, 50, 100]
        
        for game_type in game_types:
            for stake in stakes:
                response = self.make_request("POST", "/game/play", {
                    "game_type": game_type,
                    "stake": stake
                }, auth_token=token)
                
                if response and response.status_code == 200:
                    data = response.json()
                    if data.get("success") and "result" in data:
                        result = data["result"]
                        payout = data.get("payout", 0)
                        rbc_earned = data.get("rbc_earned", 0)
                        self.log_test(f"{game_type.title()} ₹{stake}", True, 
                                    f"Game played - Result: {result}, Payout: ₹{payout}, RBC: {rbc_earned}")
                    else:
                        self.log_test(f"{game_type.title()} ₹{stake}", False, "Game play failed", data)
                else:
                    error_msg = response.text if response else "Connection failed"
                    self.log_test(f"{game_type.title()} ₹{stake}", False, "Game request failed", error_msg)
        
        # Test invalid stake
        response = self.make_request("POST", "/game/play", {
            "game_type": "double_or_down",
            "stake": 5
        }, auth_token=token)
        if response and response.status_code == 400:
            self.log_test("Invalid Stake", True, "Correctly rejected stake below minimum")
        else:
            self.log_test("Invalid Stake", False, "Should reject stakes below ₹10", response.text if response else "No response")
        
        # Test game history
        response = self.make_request("GET", "/game/history", auth_token=token)
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Game History", True, f"Retrieved {len(data)} game records")
            else:
                self.log_test("Game History", False, "Invalid game history format", data)
        else:
            error_msg = response.text if response else "Connection failed"
            self.log_test("Game History", False, "Game history request failed", error_msg)
    
    def test_recovery_wheel(self):
        """Test recovery wheel functionality"""
        print("\n=== Testing Recovery Wheel ===")
        
        if not self.test_users:
            self.log_test("Recovery Wheel", False, "No authenticated users available")
            return
        
        user = self.test_users[0]
        token = user["token"]
        
        # First, ensure user has some losses by playing games
        print("Creating losses for wheel testing...")
        for i in range(3):
            self.make_request("POST", "/game/play", {
                "game_type": "double_or_down",
                "stake": 50
            }, auth_token=token)
        
        time.sleep(1)  # Brief pause
        
        # Test wheel spin
        response = self.make_request("POST", "/game/spin-wheel", {}, auth_token=token)
        if response and response.status_code == 200:
            data = response.json()
            if data.get("success") and "unlock_amount" in data:
                unlock_percent = data.get("unlock_percent", 0)
                unlock_amount = data.get("unlock_amount", 0)
                self.log_test("Recovery Wheel Spin", True, 
                            f"Wheel spun - Unlocked {unlock_percent:.1f}% ({unlock_amount:.2f} RBC)")
            else:
                self.log_test("Recovery Wheel Spin", False, "Wheel spin failed", data)
        else:
            error_msg = response.text if response else "Connection failed"
            self.log_test("Recovery Wheel Spin", False, "Wheel spin request failed", error_msg)
        
        # Test daily spin limit (should fail on second spin)
        response = self.make_request("POST", "/game/spin-wheel", {}, auth_token=token)
        if response and response.status_code == 400:
            self.log_test("Daily Spin Limit", True, "Correctly enforced daily spin limit")
        else:
            self.log_test("Daily Spin Limit", False, "Should enforce daily spin limit", response.text if response else "No response")
    
    def test_missions_system(self):
        """Test missions functionality"""
        print("\n=== Testing Missions System ===")
        
        if not self.test_users:
            self.log_test("Missions System", False, "No authenticated users available")
            return
        
        user = self.test_users[0]
        token = user["token"]
        
        # Get daily missions
        response = self.make_request("GET", "/missions/daily", auth_token=token)
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                mission_types = [m.get("mission_type") for m in data]
                expected_missions = ["play_games", "win_games", "login"]
                if all(mt in mission_types for mt in expected_missions):
                    self.log_test("Daily Missions", True, f"Retrieved {len(data)} daily missions")
                    
                    # Check mission progress
                    for mission in data:
                        progress = mission.get("progress", 0)
                        target = mission.get("target", 1)
                        completed = mission.get("completed", False)
                        mission_type = mission.get("mission_type", "unknown")
                        self.log_test(f"Mission {mission_type}", True, 
                                    f"Progress: {progress}/{target}, Completed: {completed}")
                else:
                    self.log_test("Daily Missions", False, f"Missing expected missions. Got: {mission_types}")
            else:
                self.log_test("Daily Missions", False, "No missions returned", data)
        else:
            error_msg = response.text if response else "Connection failed"
            self.log_test("Daily Missions", False, "Missions request failed", error_msg)
    
    def test_referral_system(self):
        """Test referral system"""
        print("\n=== Testing Referral System ===")
        
        if not self.test_users:
            self.log_test("Referral System", False, "No authenticated users available")
            return
        
        # Test referral stats for users
        for user in self.test_users[:2]:
            token = user["token"]
            phone = user["phone"]
            
            response = self.make_request("GET", "/referral/stats", auth_token=token)
            if response and response.status_code == 200:
                data = response.json()
                required_fields = ["referral_code", "total_referrals", "total_earned"]
                if all(field in data for field in required_fields):
                    referral_code = data["referral_code"]
                    total_referrals = data["total_referrals"]
                    total_earned = data["total_earned"]
                    self.log_test(f"Referral Stats {phone}", True, 
                                f"Code: {referral_code}, Referrals: {total_referrals}, Earned: ₹{total_earned}")
                else:
                    missing = [f for f in required_fields if f not in data]
                    self.log_test(f"Referral Stats {phone}", False, f"Missing fields: {missing}", data)
            else:
                error_msg = response.text if response else "Connection failed"
                self.log_test(f"Referral Stats {phone}", False, "Referral stats request failed", error_msg)
    
    def test_vault_stats(self):
        """Test vault statistics"""
        print("\n=== Testing Vault Stats ===")
        
        if not self.test_users:
            self.log_test("Vault Stats", False, "No authenticated users available")
            return
        
        user = self.test_users[0]
        token = user["token"]
        
        response = self.make_request("GET", "/stats/vault", auth_token=token)
        if response and response.status_code == 200:
            data = response.json()
            required_fields = ["total_losses", "vault_unlocked", "vault_locked", "rbc_balance"]
            if all(field in data for field in required_fields):
                total_losses = data["total_losses"]
                vault_unlocked = data["vault_unlocked"]
                vault_locked = data["vault_locked"]
                rbc_balance = data["rbc_balance"]
                unlock_percentage = data.get("unlock_percentage", 0)
                self.log_test("Vault Stats", True, 
                            f"Losses: ₹{total_losses}, Unlocked: ₹{vault_unlocked}, Locked: ₹{vault_locked}, RBC: {rbc_balance}, Unlock%: {unlock_percentage:.1f}%")
            else:
                missing = [f for f in required_fields if f not in data]
                self.log_test("Vault Stats", False, f"Missing fields: {missing}", data)
        else:
            error_msg = response.text if response else "Connection failed"
            self.log_test("Vault Stats", False, "Vault stats request failed", error_msg)
    
    def test_edge_cases(self):
        """Test edge cases and error handling"""
        print("\n=== Testing Edge Cases ===")
        
        # Test invalid OTP
        response = self.make_request("POST", "/auth/verify-otp", {
            "phone": "9999999999",
            "otp": "12345"  # Invalid length
        })
        if response and response.status_code == 400:
            self.log_test("Invalid OTP Length", True, "Correctly rejected invalid OTP length")
        else:
            self.log_test("Invalid OTP Length", False, "Should reject invalid OTP length", response.text if response else "No response")
        
        # Test unauthorized access
        response = self.make_request("GET", "/user/profile")  # No auth token
        if response and response.status_code == 403:
            self.log_test("Unauthorized Access", True, "Correctly rejected unauthorized request")
        else:
            self.log_test("Unauthorized Access", False, "Should reject unauthorized requests", response.text if response else "No response")
        
        # Test invalid game type
        if self.test_users:
            token = self.test_users[0]["token"]
            response = self.make_request("POST", "/game/play", {
                "game_type": "invalid_game",
                "stake": 50
            }, auth_token=token)
            if response and response.status_code == 400:
                self.log_test("Invalid Game Type", True, "Correctly rejected invalid game type")
            else:
                self.log_test("Invalid Game Type", False, "Should reject invalid game type", response.text if response else "No response")
    
    def run_all_tests(self):
        """Run all test suites"""
        print("🎮 Starting RollBack MVP Backend API Tests")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        start_time = time.time()
        
        # Run test suites
        self.test_auth_flow()
        self.test_user_profile()
        self.test_wallet_operations()
        self.test_game_mechanics()
        self.test_recovery_wheel()
        self.test_missions_system()
        self.test_referral_system()
        self.test_vault_stats()
        self.test_edge_cases()
        
        # Summary
        end_time = time.time()
        duration = end_time - start_time
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for r in self.test_results if r["success"])
        failed_tests = total_tests - passed_tests
        
        print("\n" + "=" * 60)
        print("🏁 TEST SUMMARY")
        print("=" * 60)
        print(f"⏱️  Duration: {duration:.2f} seconds")
        print(f"📊 Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"📈 Success Rate: {(passed_tests/total_tests*100):.1f}%")
        
        if failed_tests > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"   • {result['test']}: {result['message']}")
        
        print(f"\n🎯 Created {len(self.test_users)} test users")
        for user in self.test_users:
            print(f"   📱 {user['phone']} (ID: {user['user_id'][:8]}...)")
        
        return {
            "total": total_tests,
            "passed": passed_tests,
            "failed": failed_tests,
            "success_rate": passed_tests/total_tests*100,
            "duration": duration,
            "results": self.test_results
        }

if __name__ == "__main__":
    tester = RollBackTester()
    results = tester.run_all_tests()
    
    # Save results to file
    with open("/app/test_results_backend.json", "w") as f:
        json.dump(results, f, indent=2, default=str)
    
    print(f"\n💾 Detailed results saved to: /app/test_results_backend.json")