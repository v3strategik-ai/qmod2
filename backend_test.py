import requests
import sys
import json
from datetime import datetime

class ModQCRMTester:
    def __init__(self, base_url="https://modq-crm.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            status = "✅ PASSED"
        else:
            status = "❌ FAILED"
        
        result = f"{status} - {name}"
        if details:
            result += f" | {details}"
        
        print(result)
        self.test_results.append({"name": name, "success": success, "details": details})
        return success

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected: {expected_status})"
                try:
                    error_data = response.json()
                    details += f" | Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" | Response: {response.text[:100]}"

            return self.log_test(name, success, details), response

        except requests.RequestException as e:
            return self.log_test(name, False, f"Request failed: {str(e)}"), None

    def test_basic_connectivity(self):
        """Test basic API connectivity"""
        print("\n🔍 Testing Basic Connectivity...")
        success, response = self.run_test("API Root Endpoint", "GET", "", 200)
        
        if success and response:
            try:
                data = response.json()
                if "modQ" in data.get("message", ""):
                    self.log_test("API Message Content", True, "Contains modQ branding")
                else:
                    self.log_test("API Message Content", False, "Missing modQ branding")
            except:
                self.log_test("API Response Format", False, "Invalid JSON response")
        
        return success

    def test_leads_endpoints(self):
        """Test lead management endpoints"""
        print("\n🔍 Testing Lead Management...")
        
        # Test GET leads (should fail without auth)
        self.run_test("Get Leads (No Auth)", "GET", "leads", 401)
        
        # Test POST lead (should fail without auth)
        lead_data = {
            "name": "Test Lead",
            "email": "test@example.com",
            "company": "Test Company",
            "status": "new",
            "value": 1000.0
        }
        self.run_test("Create Lead (No Auth)", "POST", "leads", 401, lead_data)

    def test_analytics_endpoints(self):
        """Test analytics endpoints"""
        print("\n🔍 Testing Analytics...")
        
        # Test analytics (should fail without auth)
        self.run_test("Get Analytics (No Auth)", "GET", "analytics/dashboard", 401)

    def test_ai_endpoints(self):
        """Test AI copilot endpoints"""
        print("\n🔍 Testing AI Copilot...")
        
        # Test AI chat (should fail without auth)
        chat_data = {
            "message": "Hello, can you help me with leads?",
            "session_id": "test_session"
        }
        self.run_test("AI Chat (No Auth)", "POST", "ai/chat", 401, chat_data)
        
        # Test AI chat history (should fail without auth)
        self.run_test("AI Chat History (No Auth)", "GET", "ai/chat/history/test_session", 401)

    def test_admin_endpoints(self):
        """Test admin endpoints"""
        print("\n🔍 Testing Admin Endpoints...")
        
        # Test get users (should fail without auth)
        self.run_test("Get Users (No Auth)", "GET", "admin/users", 401)

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n🔍 Testing Authentication...")
        
        # Test get current user (should fail without auth)
        self.run_test("Get Current User (No Auth)", "GET", "auth/me", 401)
        
        # Test logout (should fail without auth)
        self.run_test("Logout (No Auth)", "POST", "auth/logout", 401)
        
        # Test session creation (should fail without session ID)
        self.run_test("Create Session (No Session ID)", "POST", "auth/session", 400)

    def test_cors_and_headers(self):
        """Test CORS and header configuration"""
        print("\n🔍 Testing CORS and Headers...")
        
        try:
            # Test OPTIONS request for CORS
            response = requests.options(f"{self.api_url}/leads", timeout=10)
            
            cors_headers = [
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Methods',
                'Access-Control-Allow-Headers'
            ]
            
            cors_present = any(header in response.headers for header in cors_headers)
            self.log_test("CORS Headers Present", cors_present, 
                         f"Status: {response.status_code}")
            
        except Exception as e:
            self.log_test("CORS Test", False, f"Error: {str(e)}")

    def test_error_handling(self):
        """Test error handling for invalid endpoints"""
        print("\n🔍 Testing Error Handling...")
        
        # Test invalid endpoint
        self.run_test("Invalid Endpoint", "GET", "invalid/endpoint", 404)
        
        # Test invalid lead ID
        self.run_test("Invalid Lead ID", "GET", "leads/invalid-id", 401)  # Should be 401 due to no auth

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting modQ CRM Backend API Tests")
        print(f"🎯 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Run all test categories
        self.test_basic_connectivity()
        self.test_auth_endpoints()
        self.test_leads_endpoints()
        self.test_analytics_endpoints()
        self.test_ai_endpoints()
        self.test_admin_endpoints()
        self.test_cors_and_headers()
        self.test_error_handling()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Show failed tests
        failed_tests = [test for test in self.test_results if not test["success"]]
        if failed_tests:
            print(f"\n❌ Failed Tests ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['name']}: {test['details']}")
        
        # Show critical issues
        critical_issues = []
        if not any(test["name"] == "API Root Endpoint" and test["success"] for test in self.test_results):
            critical_issues.append("API not accessible")
        
        if critical_issues:
            print(f"\n🚨 CRITICAL ISSUES:")
            for issue in critical_issues:
                print(f"  • {issue}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = ModQCRMTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())