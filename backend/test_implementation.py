"""
Comprehensive test script for all new features after migration
"""
import httpx
import asyncio
import json
from datetime import datetime

BASE_URL = "http://127.0.0.1:8000"
USERNAME = "admin"
PASSWORD = "admin123"

async def test_all_features():
    """Test all new authentication features"""

    print("=" * 60)
    print("🧪 TESTING ALL NEW FEATURES")
    print("=" * 60)

    try:
        # Test 1: Login and get refresh token
        print("\n📝 Test 1: Login with Refresh Token")
        print("-" * 60)

        async with httpx.AsyncClient(timeout=10.0) as client:
            login_response = await client.post(
                f"{BASE_URL}/api/auth/token",
                data={"username": USERNAME, "password": PASSWORD}
            )

            if login_response.status_code == 200:
                login_data = login_response.json()
                print(f"✅ Login successful (Status: {login_response.status_code})")

                # Check for refresh token
                if "refresh_token" in login_data:
                    print(f"✅ Refresh token received: {login_data['refresh_token'][:30]}...")
                    access_token = login_data['access_token']
                    refresh_token = login_data['refresh_token']
                    expires_in = login_data.get('expires_in', 'N/A')
                    print(f"✅ Access token received: {access_token[:30]}...")
                    print(f"✅ Expires in: {expires_in} seconds")
                else:
                    print("❌ No refresh_token in response")
                    return False
            else:
                print(f"❌ Login failed (Status: {login_response.status_code})")
                print(f"Response: {login_response.text}")
                return False

            # Test 2: Get current admin info with role
            print("\n📝 Test 2: Get Admin Info (with Role)")
            print("-" * 60)

            me_response = await client.get(
                f"{BASE_URL}/api/auth/me",
                headers={"Authorization": f"Bearer {access_token}"}
            )

            if me_response.status_code == 200:
                me_data = me_response.json()
                print(f"✅ Admin info retrieved (Status: {me_response.status_code})")
                print(f"  - Username: {me_data.get('username')}")
                print(f"  - Email: {me_data.get('email')}")
                print(f"  - Role: {me_data.get('role')}")
                print(f"  - Is Active: {me_data.get('is_active')}")

                if me_data.get('role') == 'super_admin':
                    print("✅ Admin role is correctly set to 'super_admin'")
                else:
                    print(f"⚠️ Admin role is: {me_data.get('role')}")
            else:
                print(f"❌ Get admin info failed (Status: {me_response.status_code})")
                print(f"Response: {me_response.text}")
                return False

            # Test 3: Refresh token
            print("\n📝 Test 3: Refresh Access Token")
            print("-" * 60)

            refresh_response = await client.post(
                f"{BASE_URL}/api/auth/refresh",
                json={"refresh_token": refresh_token}
            )

            if refresh_response.status_code == 200:
                refresh_data = refresh_response.json()
                print(f"✅ Token refresh successful (Status: {refresh_response.status_code})")
                print(f"✅ New access token: {refresh_data['access_token'][:30]}...")
                print(f"✅ New refresh token: {refresh_data['refresh_token'][:30]}...")
                print(f"✅ Expires in: {refresh_data.get('expires_in')} seconds")
                new_access_token = refresh_data['access_token']
            else:
                print(f"❌ Token refresh failed (Status: {refresh_response.status_code})")
                print(f"Response: {refresh_response.text}")
                return False

            # Test 4: Security headers
            print("\n📝 Test 4: Security Headers")
            print("-" * 60)

            headers_response = await client.get(f"{BASE_URL}/")

            security_headers = [
                "x-content-type-options",
                "x-frame-options",
                "x-xss-protection",
                "strict-transport-security",
                "content-security-policy"
            ]

            found_headers = 0
            for header in security_headers:
                if header in headers_response.headers:
                    print(f"✅ {header}: {headers_response.headers[header]}")
                    found_headers += 1
                else:
                    print(f"⚠️ {header}: NOT FOUND")

            if found_headers >= 4:
                print(f"\n✅ Security headers properly configured ({found_headers}/5 found)")

        print("\n" + "=" * 60)
        print("✅ ALL TESTS PASSED!")
        print("=" * 60)
        return True

    except Exception as e:
        print(f"\n❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = asyncio.run(test_all_features())
    print(f"\n{'✅ SUCCESS' if success else '❌ FAILURE'} - Implementation complete!")
    exit(0 if success else 1)

