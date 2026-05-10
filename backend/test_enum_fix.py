"""Quick test to verify enum fix"""
import httpx
import json

print("Testing login endpoint with fixed enum...")

try:
    response = httpx.post(
        "http://127.0.0.1:8000/api/auth/login",
        json={"username": "admin", "password": "admin123"},
        timeout=5.0
    )

    print(f"Status Code: {response.status_code}")

    if response.status_code == 200:
        data = response.json()
        print(f"✅ LOGIN SUCCESSFUL!")
        print(f"✅ Access Token: {data.get('access_token', '')[:50]}...")
        print(f"✅ Refresh Token: {data.get('refresh_token', '')[:50]}...")
        print(f"✅ Token Type: {data.get('token_type')}")
        print(f"✅ Expires In: {data.get('expires_in')} seconds")
        print("\n✅ ENUM FIX WORKING!")
    else:
        print(f"❌ Error: {response.status_code}")
        print(response.text)

except Exception as e:
    print(f"❌ Connection Error: {e}")
    print("Server may still be starting...")

