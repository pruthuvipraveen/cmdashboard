#!/usr/bin/env python3
"""Facebook Page Manager - Direct API approach using existing token
Uses credentials from n8n workflow
Rate limited: 4 posts/hour, 48 posts/day
"""

import warnings
warnings.filterwarnings('ignore', category=Warning)

import requests
import json
import os
import time
from pathlib import Path
from datetime import datetime, timedelta

# Rate limiting config
MAX_POSTS_PER_HOUR = 4
MAX_POSTS_PER_DAY = 48
SECONDS_BETWEEN_POSTS = 850  # ~14 minutes - allows cron every 15 min to work
RATE_LIMIT_FILE = Path(__file__).parent / '.rate_limit.json'

# Credentials from n8n workflow
PAGE_ID = "733364306524792"
# Use PAGE token (not user token) - required for posting
ACCESS_TOKEN = "EAAeg7ZCNGghUBQyXUPFFknpFVZB5izxUNOLKbkK5UxN2ZBeH0NAdbbXhRAGtEugZCSiGSJYVwfepsukUodgEshZCmnXCZCYceUkm3ZByr6PMBZCSwmRfvEalc2l09D03ZCCAB9TRAzNGOZCNwGiSzCl08FD8EqG7mgssjwTDAUdIvigYbhYKusnOnOc8mDHGyrzdNLEEZBwpxZCW6IRG2gkS3AFD"
DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1468974832061382719/MfKLhuWIm9DX19won6wDj5nqayqVUz52ntucDJgFNcjWI5invePHXsvwLRffEzX5E1Lt"

# Rate limiting functions
def load_rate_limit_data():
    """Load rate limit tracking data from file"""
    if RATE_LIMIT_FILE.exists():
        with open(RATE_LIMIT_FILE, 'r') as f:
            return json.load(f)
    return {
        'post_times': [],  # List of timestamps when posts were made
        'last_reset': datetime.now().isoformat()
    }

def save_rate_limit_data(data):
    """Save rate limit tracking data to file"""
    with open(RATE_LIMIT_FILE, 'w') as f:
        json.dump(data, f)

def check_rate_limits():
    """
    Check if we can post within rate limits
    Returns: (can_post: bool, wait_seconds: int, message: str)
    """
    data = load_rate_limit_data()
    now = datetime.now()
    
    # Clean old posts (older than 24 hours)
    one_day_ago = now - timedelta(days=1)
    data['post_times'] = [
        t for t in data['post_times']
        if datetime.fromisoformat(t) > one_day_ago
    ]
    
    # Check daily limit
    if len(data['post_times']) >= MAX_POSTS_PER_DAY:
        # Find when we can post again (24 hours after oldest post)
        oldest_post = datetime.fromisoformat(data['post_times'][0])
        reset_time = oldest_post + timedelta(days=1)
        wait_seconds = int((reset_time - now).total_seconds())
        return False, wait_seconds, f"Daily limit ({MAX_POSTS_PER_DAY}) reached. Wait {wait_seconds//3600}h {wait_seconds%3600//60}m"
    
    # Check hourly limit
    one_hour_ago = now - timedelta(hours=1)
    posts_last_hour = [
        t for t in data['post_times']
        if datetime.fromisoformat(t) > one_hour_ago
    ]
    
    if len(posts_last_hour) >= MAX_POSTS_PER_HOUR:
        # Find when we can post again
        oldest_in_hour = datetime.fromisoformat(posts_last_hour[0])
        reset_time = oldest_in_hour + timedelta(hours=1)
        wait_seconds = int((reset_time - now).total_seconds())
        return False, wait_seconds, f"Hourly limit ({MAX_POSTS_PER_HOUR}) reached. Wait {wait_seconds//3600}h {wait_seconds%3600//60}m"
    
    # Check minimum time between posts (for spacing) - DISABLED to allow cron every 15 min
    # if data['post_times']:
    #     last_post_time = datetime.fromisoformat(data['post_times'][-1])
    #     time_since_last = (now - last_post_time).total_seconds()
    #     if time_since_last < SECONDS_BETWEEN_POSTS:
    #         wait_seconds = int(SECONDS_BETWEEN_POSTS - time_since_last)
    #         return False, wait_seconds, f"Spacing posts. Wait {wait_seconds//60}m {wait_seconds%60}s"
    
    save_rate_limit_data(data)
    return True, 0, "OK"

def record_post():
    """Record that a post was made"""
    data = load_rate_limit_data()
    data['post_times'].append(datetime.now().isoformat())
    save_rate_limit_data(data)
    
    # Show current stats
    now = datetime.now()
    one_hour_ago = now - timedelta(hours=1)
    one_day_ago = now - timedelta(days=1)
    
    posts_hour = len([t for t in data['post_times'] if datetime.fromisoformat(t) > one_hour_ago])
    posts_day = len([t for t in data['post_times'] if datetime.fromisoformat(t) > one_day_ago])
    
    print(f"📊 Rate limit stats: {posts_hour}/{MAX_POSTS_PER_HOUR} this hour, {posts_day}/{MAX_POSTS_PER_DAY} today")


class FacebookPageManager:
    def __init__(self, page_id=None, access_token=None):
        self.page_id = page_id or PAGE_ID
        self.access_token = access_token or ACCESS_TOKEN
        self.base_url = "https://graph.facebook.com/v18.0"
    
    def post_text(self, message):
        """Post text-only content to Facebook page"""
        url = f"{self.base_url}/{self.page_id}/feed"
        params = {
            "message": message,
            "access_token": self.access_token
        }
        
        response = requests.post(url, params=params)
        result = response.json()
        
        if response.status_code == 200 and 'id' in result:
            print(f"✅ Posted text successfully. Post ID: {result['id']}")
            return result
        else:
            print(f"❌ Failed to post text: {result}")
            return None
    
    def post_photo(self, message, photo_path):
        """Post photo with caption to Facebook page"""
        url = f"{self.base_url}/{self.page_id}/photos"
        
        if not os.path.exists(photo_path):
            print(f"❌ Photo not found: {photo_path}")
            return None
        
        with open(photo_path, 'rb') as photo:
            files = {'source': photo}
            params = {
                "message": message,
                "access_token": self.access_token
            }
            
            response = requests.post(url, files=files, params=params)
            result = response.json()
        
        if response.status_code == 200 and 'id' in result:
            print(f"✅ Posted photo successfully. Post ID: {result['id']}")
            return result
        else:
            print(f"❌ Failed to post photo: {result}")
            return None
    
    def list_posts(self, limit=10):
        """List recent posts from the page"""
        url = f"{self.base_url}/{self.page_id}/posts"
        params = {
            "access_token": self.access_token,
            "limit": limit,
            "fields": "id,message,created_time,permalink_url"
        }
        
        response = requests.get(url, params=params)
        result = response.json()
        
        if response.status_code == 200:
            posts = result.get('data', [])
            print(f"📋 Found {len(posts)} posts:")
            for post in posts:
                msg = post.get('message', '')[:50] + '...' if post.get('message') else '(no message)'
                print(f"  - {post['id']}: {msg}")
            return posts
        else:
            print(f"❌ Failed to list posts: {result}")
            return []
    
    def delete_post(self, post_id):
        """Delete a post"""
        url = f"{self.base_url}/{post_id}"
        params = {"access_token": self.access_token}
        
        response = requests.delete(url, params=params)
        result = response.json()
        
        if response.status_code == 200 and result.get('success'):
            print(f"✅ Deleted post: {post_id}")
            return True
        else:
            print(f"❌ Failed to delete post: {result}")
            return False


def notify_discord(message):
    """Send notification to Discord"""
    payload = {"content": message}
    response = requests.post(DISCORD_WEBHOOK, json=payload)
    return response.status_code == 204


def notify_telegram(message):
    """Send notification to Telegram via OpenClaw message tool"""
    try:
        # Use OpenClaw's internal messaging - this will be called by the agent
        print(f"[TELEGRAM_NOTIFICATION] {message}")
        return True
    except:
        return False


def post_from_sheet_row(row_data):
    """Post a single row from Google Sheet - text-only when no image available"""
    fb = FacebookPageManager()
    
    post_id = row_data.get('PostID')
    content = row_data.get('PostContent', '')
    image_path = row_data.get('ImagePath', '')
    
    print(f"\n📝 Posting #{post_id}...")
    
    # Check if image exists and is valid - IMAGES ARE MANDATORY
    has_image = image_path and os.path.exists(image_path)
    
    if not has_image:
        print(f"   ⏳ WAITING: No image yet for post #{post_id}")
        print(f"      Image path: {image_path or '(empty)'}")
        print(f"      Will retry on next cron run (15 min)")
        return {
            'success': False,
            'post_id': post_id,
            'error': 'WAITING_FOR_IMAGE',
            'has_image': False,
            'skip_update': True  # Don't mark sheet - leave unpublished
        }
    
    # Post with image (only path - images are mandatory)
    result = fb.post_photo(content, image_path)
    
    if result:
        fb_post_id = result.get('id')
        notify_discord(f"✅ Posted #{post_id} to Facebook: {fb_post_id}")
        return {
            'success': True,
            'post_id': post_id,
            'facebook_post_id': fb_post_id,
            'has_image': has_image
        }
    else:
        error_detail = "Facebook API returned error - check token/permissions"
        print(f"   ❌ API ERROR: {error_detail}")
        return {
            'success': False,
            'post_id': post_id,
            'error': error_detail
        }


def post_all_unpublished():
    """Read from Google Sheets and post all unpublished content"""
    from google.oauth2 import service_account
    from googleapiclient.discovery import build
    import warnings
    import fcntl
    warnings.filterwarnings('ignore')
    
    SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
    CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
    N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'
    LOCK_FILE = Path(__file__).parent / '.fb_posting.lock'
    
    # Try to acquire lock to prevent multiple instances
    try:
        lock_fd = open(LOCK_FILE, 'w')
        fcntl.flock(lock_fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        print("🔒 Acquired posting lock")
    except IOError:
        print("⏳ Another posting process is already running. Exiting.")
        return []
    
    print("📊 Reading unpublished posts from Google Sheets...")
    
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    service = build('sheets', 'v4', credentials=creds)
    
    # Read all data
    result = service.spreadsheets().values().get(
        spreadsheetId=N8N_SHEET,
        range='Sheet1!A2:J'
    ).execute()
    
    rows = result.get('values', [])
    
    # Filter unpublished - check for empty or 'NO' in Published column (F, index 5)
    unpublished = []
    for i, row in enumerate(rows, start=2):
        published_val = row[5] if len(row) > 5 else ''
        if published_val == '' or published_val == 'NO':  # Empty or NO means unpublished
            unpublished.append({
                'row': i,
                'PostID': row[0] if len(row) > 0 else '',
                'PostContent': row[1] if len(row) > 1 else '',
                'ImagePath': row[3] if len(row) > 3 else '',  # ImagePath is column D (index 3)
                'Published': published_val
            })
    
    print(f"Found {len(unpublished)} unpublished posts\n")
    
    # Only post ONE post per run to avoid long-running processes
    # This prevents race conditions with cron running every 15 minutes
    results = []
    if not unpublished:
        print("No unpublished posts found")
        return results
    
    # Get the first unpublished post
    post_data = unpublished[0]
    
    # Check rate limits before posting
    can_post, wait_seconds, message = check_rate_limits()
    
    if not can_post:
        print(f"⏳ Rate limit hit: {message}")
        print(f"   Will retry Post #{post_data['PostID']} next time.")
        notify_discord(f"⏳ Posting paused: {message}. Will retry later.")
        # Release lock before returning
        fcntl.flock(lock_fd, fcntl.LOCK_UN)
        lock_fd.close()
        return results
    
    result = post_from_sheet_row(post_data)
    
    if result['success']:
        record_post()  # Track this post for rate limiting
        result['timestamp'] = datetime.now().isoformat()
        
        # Update sheet to mark as published (columns F, G, H)
        service.spreadsheets().values().update(
            spreadsheetId=N8N_SHEET,
            range=f'Sheet1!F{post_data["row"]}:H{post_data["row"]}',
            valueInputOption='RAW',
            body={
                'values': [['YES', result['timestamp'], result['facebook_post_id']]]
            }
        ).execute()
        print(f"   📋 Marked as published in sheet (Row {post_data['row']}, columns F-H)")
    elif result.get('error') == 'WAITING_FOR_IMAGE':
        # Waiting for image - silent retry, don't notify
        print(f"   ⏳ Left unpublished (waiting for image)")
    else:
        # API ERROR - notify owner and wait for manual fix, DON'T mark as failed
        error_msg = result.get('error', 'Unknown error')
        post_id = post_data.get('PostID', 'unknown')
        notify_discord(f"🚨 **API ERROR** - Post #{post_id} needs manual fix!\nError: {error_msg}\nSheet row: {post_data['row']}")
        print(f"   🚨 API ERROR - Notified owner, waiting for manual fix")
        print(f"      Error: {error_msg}")
        print(f"      Post #{post_id} left unpublished for retry after fix")
    
    results.append(result)
    
    # Summary
    success_count = sum(1 for r in results if r['success'])
    waiting_image = sum(1 for r in results if r.get('error') == 'WAITING_FOR_IMAGE')
    api_errors = sum(1 for r in results if not r['success'] and r.get('error') and r.get('error') != 'WAITING_FOR_IMAGE')
    remaining = len(unpublished) - success_count
    print(f"\n📊 Summary: {success_count} posted, {waiting_image} waiting for image, {api_errors} API errors (need fix), {remaining} remaining")
    print(f"   Next check in 15 minutes (cron schedule)")
    
    # Release lock
    fcntl.flock(lock_fd, fcntl.LOCK_UN)
    lock_fd.close()
    print("🔓 Released posting lock")
    
    return results


if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        print("Facebook Page Manager")
        print("\nUsage:")
        print("  python3 fb_manager.py list              # List recent posts")
        print("  python3 fb_manager.py post <row_num>    # Post specific row from sheet")
        print("  python3 fb_manager.py post-all          # Post all unpublished from sheet")
        print("  python3 fb_manager.py delete <post_id>  # Delete a post")
        sys.exit(1)
    
    command = sys.argv[1]
    fb = FacebookPageManager()
    
    if command == 'list':
        fb.list_posts()
    
    elif command == 'post-all':
        post_all_unpublished()
    
    elif command == 'delete' and len(sys.argv) > 2:
        fb.delete_post(sys.argv[2])
    
    else:
        print(f"Unknown command: {command}")
