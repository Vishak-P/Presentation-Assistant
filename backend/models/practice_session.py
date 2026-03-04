from extensions import mongo
from bson import ObjectId
from datetime import datetime, timezone

class PracticeSession:
    def __init__(self, user_id, session_type, content, metrics, duration=0):
        self.user_id = ObjectId(user_id) if isinstance(user_id, str) else user_id
        self.session_type = session_type  # 'practice' or 'presentation'
        self.content = content  # text content or presentation details
        self.metrics = metrics  # performance metrics
        self.duration = duration
        self.timestamp = datetime.now(timezone.utc)
        self.status = 'completed'

    def save(self):
        try:
            return mongo.db.practice_sessions.insert_one({
                'user_id': self.user_id,
                'session_type': self.session_type,
                'content': self.content,
                'metrics': self.metrics,
                'duration': self.duration,
                'timestamp': self.timestamp,
                'status': self.status
            })
        except Exception as e:
            print(f"[ERROR] Failed to save practice session: {e}")
            return None

    @staticmethod
    def get_user_sessions(user_id, session_type=None, limit=None, skip=0):
        try:
            query = {'user_id': ObjectId(user_id)}
            if session_type:
                query['session_type'] = session_type
            
            cursor = mongo.db.practice_sessions.find(query).sort('timestamp', -1)
            if skip: cursor = cursor.skip(skip)
            if limit: cursor = cursor.limit(limit)
            return list(cursor)
        except Exception as e:
            print(f"[ERROR] Failed to get user sessions: {e}")
            return []

    @staticmethod
    def get_user_analytics(user_id):
        try:
            pipeline = [
                {'$match': {'user_id': ObjectId(user_id)}},
                {'$group': {
                    '_id': None,
                    'total_sessions': {'$sum': 1},
                    'total_duration': {'$sum': '$duration'},
                    'avg_wpm': {'$avg': '$metrics.words_per_minute'},
                    'avg_filler_rate': {'$avg': '$metrics.filler_rate'},
                    'avg_clarity': {'$avg': '$metrics.clarity_score'},
                    'total_words': {'$sum': '$metrics.word_count'},
                    'total_fillers': {'$sum': '$metrics.filler_count'},
                    'practice_sessions': {'$sum': {'$cond': [{'$eq': ['$session_type', 'practice']}, 1, 0]}},
                    'presentation_sessions': {'$sum': {'$cond': [{'$eq': ['$session_type', 'presentation']}, 1, 0]}}
                }}
            ]
            result = list(mongo.db.practice_sessions.aggregate(pipeline))
            return result[0] if result else {}
        except Exception as e:
            print(f"[ERROR] Failed to get user analytics: {e}")
            return {}

    @staticmethod
    def get_progress_data(user_id, days=30):
        try:
            from datetime import timedelta
            start_date = datetime.now(timezone.utc) - timedelta(days=days)
            
            pipeline = [
                {'$match': {
                    'user_id': ObjectId(user_id),
                    'timestamp': {'$gte': start_date}
                }},
                {'$group': {
                    '_id': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$timestamp'}},
                    'sessions': {'$sum': 1},
                    'avg_score': {'$avg': '$metrics.clarity_score'},
                    'total_duration': {'$sum': '$duration'}
                }},
                {'$sort': {'_id': 1}}
            ]
            return list(mongo.db.practice_sessions.aggregate(pipeline))
        except Exception as e:
            print(f"[ERROR] Failed to get progress data: {e}")
            return []