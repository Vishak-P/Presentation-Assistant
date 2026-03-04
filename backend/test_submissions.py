#!/usr/bin/env python3
"""
Test script to verify submission functionality
"""

import os
import sys
from datetime import datetime, timezone

# Add the backend directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def test_submissions():
    """Test submission functionality"""
    try:
        # Initialize app
        from app import create_app
        app = create_app()
        
        with app.app_context():
            from models.submission import Submission
            from extensions import mongo
            
            # Check if we can connect to MongoDB
            try:
                # Test connection
                mongo.db.command('ping')
                print("✓ MongoDB connection successful")
                
                # Count total submissions
                total_submissions = mongo.db.submissions.count_documents({})
                print(f"✓ Total submissions in database: {total_submissions}")
                
                # Test Submission model methods
                if total_submissions > 0:
                    # Get a sample submission
                    sample = mongo.db.submissions.find_one()
                    if sample:
                        user_id = sample['user_id']
                        user_submissions = Submission.get_user_submissions(str(user_id), limit=5)
                        print(f"✓ Found {len(user_submissions)} submissions for user {user_id}")
                        
                        # Test count method
                        count = Submission.get_user_submission_count(str(user_id))
                        print(f"✓ User submission count: {count}")
                        
                        # Test average score
                        avg_score = Submission.get_average_score(str(user_id))
                        print(f"✓ Average score for user: {avg_score:.2f}")
                else:
                    print("ℹ No submissions found in database")
                
            except Exception as mongo_error:
                print(f"✗ MongoDB error: {mongo_error}")
                return False
                
    except Exception as e:
        print(f"✗ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == '__main__':
    print("Testing submission functionality...")
    success = test_submissions()
    if success:
        print("✓ All tests passed!")
    else:
        print("✗ Tests failed!")
        sys.exit(1)