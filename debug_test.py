#!/usr/bin/env python3
import requests
import json

BASE_URL = "https://playwithsafety.preview.emergentagent.com/api"

# First, create a user and get token
print("1. Creating user...")
login_resp = requests.post(f"{BASE_URL}/auth/login", json={"phone": "9999999999"})
print(f"Login: {login_resp.status_code} - {login_resp.text}")

otp_resp = requests.post(f"{BASE_URL}/auth/verify-otp", json={"phone": "9999999999", "otp": "123456"})
print(f"OTP: {otp_resp.status_code} - {otp_resp.text}")

if otp_resp.status_code == 200:
    token = otp_resp.json()["token"]
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    print("\n2. Playing games to create losses...")
    for i in range(3):
        game_resp = requests.post(f"{BASE_URL}/game/play", 
                                json={"game_type": "double_or_down", "stake": 50}, 
                                headers=headers)
        print(f"Game {i+1}: {game_resp.status_code} - {game_resp.json() if game_resp.status_code == 200 else game_resp.text}")
    
    print("\n3. Testing recovery wheel...")
    wheel_resp = requests.post(f"{BASE_URL}/game/spin-wheel", json={}, headers=headers)
    print(f"Wheel: {wheel_resp.status_code} - {wheel_resp.text}")
    
    print("\n4. Testing edge cases...")
    # Invalid deposit
    invalid_deposit = requests.post(f"{BASE_URL}/wallet/deposit", json={"amount": 5}, headers=headers)
    print(f"Invalid deposit: {invalid_deposit.status_code} - {invalid_deposit.text}")
    
    # Invalid OTP
    invalid_otp = requests.post(f"{BASE_URL}/auth/verify-otp", json={"phone": "1234567890", "otp": "12345"})
    print(f"Invalid OTP: {invalid_otp.status_code} - {invalid_otp.text}")
    
    # Unauthorized access
    unauth = requests.get(f"{BASE_URL}/user/profile")
    print(f"Unauthorized: {unauth.status_code} - {unauth.text}")