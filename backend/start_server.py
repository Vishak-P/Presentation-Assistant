#!/usr/bin/env python3

import subprocess
import time
import requests
import sys

def start_server():
    """Start the Flask server"""
    try:
        print("Starting Flask server...")
        process = subprocess.Popen([
            sys.executable, "app.py"
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        # Wait a bit for server to start
        time.sleep(3)
        
        # Check if server is running
        try:
            response = requests.get('http://localhost:5000/health', timeout=5)
            if response.status_code == 200:
                print("✅ Server started successfully!")
                print(f"Health check: {response.json()}")
                return process
            else:
                print(f"❌ Server health check failed: {response.status_code}")
        except Exception as e:
            print(f"❌ Server not responding: {e}")
            
        # Print any errors
        stdout, stderr = process.communicate(timeout=1)
        if stderr:
            print(f"Server errors: {stderr}")
        if stdout:
            print(f"Server output: {stdout}")
            
        return None
        
    except Exception as e:
        print(f"Failed to start server: {e}")
        return None

if __name__ == "__main__":
    server_process = start_server()
    if server_process:
        print("Server is running. Press Ctrl+C to stop.")
        try:
            server_process.wait()
        except KeyboardInterrupt:
            print("\nStopping server...")
            server_process.terminate()
    else:
        print("Failed to start server.")