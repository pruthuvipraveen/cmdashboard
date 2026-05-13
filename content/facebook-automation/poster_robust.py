#!/usr/bin/env python3
"""
Facebook Poster - Robust Version with Detailed Logging
Posts one post per run (15‑minute spacing), respects hourly limit (4/hour)
"""

import warnings
warnings.filterwarnings('ignore')

import requests
import json
import os
import sys
from pathlib import Path
from datetime import datetime, timedelta

# Config
MAX_POSTS_PER_HOUR = 4
MAX_POSTS_PER_DAY = 48
RATE_LIMIT_FILE = Path(__file__).parent / '.rate_limit.json'
LOG_FILE = Path(__file__).parent / 'poster.log'

# Facebook credentials
PAGE_ID = "733364306524792"
ACCESS_TOKEN = "EAAeg7ZCNGghUBQyXUPFFknpFVZB5izxUNOLKbkK5UxN2ZBeH0NAdbbXhRAGtEugZCSiGSJYVwfepsukUodgEshZCmnXCZCYceUkm3ZByr6PMBZCSwmRfvEalc2l09D03ZCCAB9TRAzNGOZCNwGiSzCl08FD8EqG7mgssjwTDAUdIvigYbhYKusnOnOc8mDHGyrzdNLEEZBwpxZCW6IRG2gkS3AFD"
DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1468974832061382719/MfKLhuWIm9DX19won6wDj5nqayqVUz52ntucDJgFNcjWI5invePHXsvwLRffEzX5E1Lt"

# Google Sheets setup
sys.path.insert(0, str(Path(__file__).parent))
from google_sheets_integration import get_service, YAL_N8N_SHEET

def log(msg):
    """Write to log file"""
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    log_msg = f"[{timestamp}] {msg}"
    print(log_msg)
    with open(LOG_FILE, 'a') as f:
        f.write(log_msg + '\n')

def load_rate_data():
    if RATE_LIMIT_FILE.exists():
        return json.loads(RATE_LIMIT_FILE.read_text())
    return {'post_times': []}

def save_rate_data(data):
    RATE_LIMIT_FILE.write_text(json.dumps(data, indent=2))

def check_rate_limit():
    """Check if we can post - hourly limit only"""
    data = load_rate_data()
    now = datetime.now()
    
    # Clean old posts
    one_day_ago = now - timedelta(days=1)
    data['post_times'] = [t for t in data['post_times'] if datetime.fromisoformat(t) > one_day_ago]
    
    # Check hourly
    one_hour_ago = now - timedelta(hours=1)
    posts_last_hour = [t for t in data['post_times'] if datetime.fromisoformat(t) > one_hour_ago]
    
    remaining = MAX_POSTS_PER_HOUR - len(posts_last_hour)
    
    if remaining <= 0:
        # Find when we can post again
        if posts_last_hour:
            oldest = datetime.fromisoformat(posts_last_hour[0])
            reset_time = oldest + timedelta(hours=1)
            wait_minutes = int((reset_time - now).total_seconds() / 60)
            return False, 0, f"Hourly limit reached. Wait {wait_minutes} min until {reset_time.strftime('%H:%M')}"
        return False, 0, "Hourly limit reached"
    
    save_rate_data(data)
    return True, remaining, f"Can post {remaining}/{MAX_POSTS_PER_HOUR} this hour"

def record_post():
    data = load_rate_data()
    data['post_times'].append(datetime.now().isoformat())
    save_rate_data(data)

def post_to_facebook(content, image_path):
    """Post photo to Facebook"""
    url = f"https://graph.facebook.com/v18.0/{PAGE_ID}/photos"
    
    with open(image_path, 'rb') as img:
        files = {'file': img}
        data = {
            'message': content,
            'access_token': ACCESS_TOKEN
        }
        response = requests.post(url, files=files, data=data, timeout=60)
    
    return response.json()

def get_unpublished_posts():
    """Get list of unpublished posts from sheet"""
    try:
        service = get_service()
        result = service.spreadsheets().values().get(
            spreadsheetId=YAL_N8N_SHEET,
            range='Sheet1!A2:J'
        ).execute()
        
        rows = result.get('values', [])
        unpublished = []
        
        for i, row in enumerate(rows, start=2):
            published = row[5] if len(row) > 5 else ''
            if published in ('', 'NO'):
                unpublished.append({
                    'row': i,
                    'id': row[0] if len(row) > 0 else '',
                    'content': row[1] if len(row) > 1 else '',
                    'image': row[3] if len(row) > 3 else ''
                })
        
        return unpublished
    except Exception as e:
        log(f"❌ Error reading sheet: {e}")
        return []

def mark_published(row_num, post_id):
    """Mark post as published in sheet"""
    try:
        service = get_service()
        service.spreadsheets().values().update(
            spreadsheetId=YAL_N8N_SHEET,
            range=f'Sheet1!F{row_num}:H{row_num}',
            valueInputOption='RAW',
            body={'values': [['YES', datetime.now().isoformat(), post_id]]}
        ).execute()
        return True
    except Exception as e:
        log(f"❌ Error marking published: {e}")
        return False

def notify_discord(msg):
    try:
        requests.post(DISCORD_WEBHOOK, json={'content': msg}, timeout=10)
    except:
        pass

def main():
    log(f"=== Starting Facebook Poster - {datetime.now().strftime('%H:%M')} ===")
    
    # Check rate limit
    can_post, remaining_slots, msg = check_rate_limit()
    log(f"📊 Rate check: {msg}")
    
    if not can_post:
        log(f"⏳ {msg}")
        log("=== Exiting - rate limit ===")
        return
    
    # Get unpublished posts
    posts = get_unpublished_posts()
    log(f"📋 Found {len(posts)} unpublished posts")
    
    if not posts:
        log("✅ No posts to publish")
        log("=== Exiting - no posts ===")
        return
    
    # Filter posts with valid images before slicing
    valid_posts = []
    for post in posts:
        if not post['image']:
            log(f"⏩ Skipping #{post['id']} (Row {post['row']}) - no image path")
            continue
        if not os.path.exists(post['image']):
            log(f"⏩ Skipping #{post['id']} (Row {post['row']}) - image file missing: {post['image'][:50]}...")
            continue
        valid_posts.append(post)
    
    log(f"📁 {len(valid_posts)} posts with valid images available")
    
    # Post only ONE post per run (15‑minute spacing)
    posted_count = 0
    if valid_posts:
        post = valid_posts[0]
        log(f"\n📝 Posting #{post['id']} (Row {post['row']})...")
        
        try:
            result = post_to_facebook(post['content'], post['image'])
            
            if 'id' in result:
                fb_post_id = result['id']
                record_post()
                if mark_published(post['row'], fb_post_id):
                    log(f"   ✅ Posted! ID: {fb_post_id}")
                    notify_discord(f"✅ Posted #{post['id']}: {fb_post_id}")
                    posted_count += 1
                else:
                    log(f"   ⚠️ Posted but failed to mark in sheet")
            else:
                error = result.get('error', {}).get('message', 'Unknown error')
                log(f"   ❌ API Error: {error}")
                notify_discord(f"🚨 Error posting #{post['id']}: {error}")
        
        except Exception as e:
            log(f"   ❌ Exception: {e}")
            notify_discord(f"🚨 Exception posting #{post['id']}: {e}")
    
    log(f"\n📊 Summary: Posted {posted_count} posts this run")
    log(f"   Remaining in queue: {len(posts) - posted_count}")
    log("=== Done ===")

if __name__ == '__main__':
    main()
