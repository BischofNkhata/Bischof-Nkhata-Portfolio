"""Verify enum fix - clean version"""
import httpx
import json

print("=" * 60)
print("Testing login endpoint with FIXED ENUM...")
print("=" * 60)

try:
    response = httpx.post(
        "http://127.0.0.1:8000/api/auth/login",
        json={"username": "admin", "password": "admin123"},
        timeout=5.0
    )

    print(f"\nHTTP Status: {response.status_code}")

    if response.status_code == 200:
        data = response.json()
        print("\n>>> LOGIN SUCCESS! <<<\n")
        print("Response:")
        print(f"  - access_token: {str(data.get('access_token', ''))[:40]}...")
        print(f"  - refresh_token: {str(data.get('refresh_token', ''))[:40]}...")
        print(f"  - token_type: {data.get('token_type')}")
        print(f"  - expires_in: {data.get('expires_in')} seconds")
        print("\n" + "=" * 60)
        print("ENUM FIX VERIFIED - WORKING CORRECTLY!")
        print("=" * 60)
    else:
        print(f"\nError: {response.status_code}")
        print(response.text)

except Exception as e:
    print(f"\nConnection Error: {e}")
    print("Server may not be running")

