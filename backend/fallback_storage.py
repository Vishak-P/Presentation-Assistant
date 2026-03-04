"""
Simple in-memory storage fallback when MongoDB is not available
"""

class InMemoryStorage:
    def __init__(self):
        self.users = {}
        self.submissions = {}
        self.user_counter = 1
        self.submission_counter = 1
    
    def insert_user(self, user_data):
        user_id = self.user_counter
        self.users[user_id] = {**user_data, '_id': user_id}
        self.user_counter += 1
        return user_id
    
    def find_user(self, query):
        for user in self.users.values():
            if all(user.get(k) == v for k, v in query.items()):
                return user
        return None
    
    def insert_submission(self, submission_data):
        sub_id = self.submission_counter
        self.submissions[sub_id] = {**submission_data, '_id': sub_id}
        self.submission_counter += 1
        return sub_id
    
    def get_user_submissions(self, user_id):
        return [s for s in self.submissions.values() if s.get('user_id') == user_id]

# Global instance
storage = InMemoryStorage()