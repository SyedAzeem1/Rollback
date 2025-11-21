#!/usr/bin/env python3
"""
Focused test for specific failing scenarios
"""

import requests
import json
import time

BASE_URL = "https://playwithsafety.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

def test_edge_cases():
    print("=== Testing Edge Cases ===")
    
    # Test invalid OTP length
    response = requests.post(f"{BASE_URL}/auth/verify-otp", 
                           json={"phone": "9999999999", "otp": "12345"}, 
                           headers=HEADERS, timeout=10)
    print(f"Invalid OTP Length: {response.status_code} - {response.text}")
    
    # Test unauthorized access
    response = requests.get(f"{BASE_URL}/user/profile", headers=HEADERS, timeout=10)
    print(f"Unauthorized Access: {response.status_code} - {response.text}")
    
    # Create a user for authenticated tests
    requests.post(f"{BASE_URL}/auth/login", json={"phone": "8888888888"}, timeout=10)
    otp_resp = requests.post(f"{BASE_URL}/auth/verify-otp", 
                           json={"phone": "8888888888", "otp": "123456"}, 
                           timeout=10)
    
    if otp_resp.status_code == 200:
        token = otp_resp.json()["token"]
        auth_headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        
        # Test invalid deposit
        response = requests.post(f"{BASE_URL}/wallet/deposit", 
                               json={"amount": 5}, 
                               headers=auth_headers, timeout=10)
        print(f"Invalid Deposit: {response.status_code} - {response.text}")
        
        # Test insufficient balance withdrawal
        response = requests.post(f"{BASE_URL}/wallet/withdraw", 
                               json={"amount": 100000}, 
                               headers=auth_headers, timeout=10)
        print(f"Insufficient Balance Withdraw: {response.status_code} - {response.text}")
        
        # Test invalid stake
        response = requests.post(f"{BASE_URL}/game/play", 
                               json={"game_type": "double_or_down", "stake": 5}, 
                               headers=auth_headers, timeout=10)
        print(f"Invalid Stake: {response.status_code} - {response.text}")
        
        # Test invalid game type
        response = requests.post(f"{BASE_URL}/game/play", 
                               json={"game_type": "invalid_game", "stake": 50}, 
                               headers=auth_headers, timeout=10)
        print(f"Invalid Game Type: {response.status_code} - {response.text}")
        
        # Test recovery wheel with losses
        print("\nCreating losses for wheel test...")
        for i in range(2):
            requests.post(f"{BASE_URL}/game/play", 
                        json={"game_type": "double_or_down", "stake": 50}, 
                        headers=auth_headers, timeout=10)
        
        # Test wheel spin
        response = requests.post(f"{BASE_URL}/game/spin-wheel", 
                               json={}, 
                               headers=auth_headers, timeout=10)
        print(f"Recovery Wheel Spin: {response.status_code} - {response.text}")
        
        # Test daily spin limit
        response = requests.post(f"{BASE_URL}/game/spin-wheel", 
                               json={}, 
                               headers=auth_headers, timeout=10)
        print(f"Daily Spin Limit: {response.status_code} - {response.text}")

if __name__ == "__main__":
    test_edge_cases()