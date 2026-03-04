#!/usr/bin/env python3
"""
Install script for Whisper and dependencies
"""
import subprocess
import sys
import os

def install_package(package):
    """Install a package using pip"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"✅ {package} installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install {package}: {e}")
        return False

def main():
    print("🚀 Installing Whisper and transcription dependencies...")
    
    packages = [
        "openai-whisper",
        "google-cloud-speech", 
        "ffmpeg-python",
        "torch",  # Required for Whisper
        "torchaudio"  # Required for Whisper
    ]
    
    success_count = 0
    
    for package in packages:
        if install_package(package):
            success_count += 1
    
    print(f"\n📊 Installation Summary:")
    print(f"✅ Successfully installed: {success_count}/{len(packages)} packages")
    
    if success_count == len(packages):
        print("\n🎉 All packages installed successfully!")
        print("\nNext steps:")
        print("1. For Google Speech-to-Text, set up credentials:")
        print("   export GOOGLE_APPLICATION_CREDENTIALS='path/to/service-account-key.json'")
        print("2. Test Whisper: python -c \"import whisper; print('Whisper ready!')\"")
    else:
        print(f"\n⚠️  {len(packages) - success_count} packages failed to install")
        print("You may need to install them manually or check your Python environment")

if __name__ == "__main__":
    main()