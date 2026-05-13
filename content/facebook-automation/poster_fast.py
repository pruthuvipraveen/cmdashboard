#!/usr/bin/env python3
"""
Facebook Poster - Streamlined Version
Posts immediately without delays, respects only hourly limit (4/hour)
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

# Facebook credentials
PAGE_ID = "733364306524792"
ACCESS_TOKEN = "EAAeg7ZCNGghUBQyXUPFFknpFVZB5izxUNOLKbkK5UxN2ZBeH0NAdbbXhRAGtEugZCSiGSJYVwfepsukUodgEshZCmnXCZCYceUkm3ZByr6PMBZCSwmRfvEalc2l09D03ZCCAB9TRAzNGOZCNwGiSzCl08FD8EqG7mgssjwTDAUdIvigYbhYKusnOnOc8mDHGyrzdNLEEZBwpxZCW6IRG2gkS3AFD"
DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1468974832061382719/MfKLhuWIm9DX19won6wDj5nqayqVUz52ntucDJgFNcjWI5invePHXsvwLRffEzX5E1Lt"

# Google Sheets setup
sys.path.insert(0, str(Path(__file__).parent))
from google_sheets_integration import get_service, YAL_N8N_SHEET

def load_rate_data():
    if RATE_LIMIT_FILE.exists():
        return json.loads(RATE_LIMIT_FILE.read_text())
    return {'post_times': []}

def save_rate_data(data):
    RATE_LIMIT_FILE.write_text(json.dumps(data, indent=2))

def check_rate_limit():
    """Simple check: only hourly limit matters now"""
    data = load_rate_data()
    now = datetime.now()
    
    # Clean old posts
    one_day_ago = now - timedelta(days=1)
    data['post_times'] = [t for t in data['post_times'] if datetime.fromisoformat(t) > one_day_ago]
    
    # Check hourly
    one_hour_ago = now - timedelta(hours=1)
    posts_last_hour = [t for t in data['post_times'] if datetime.fromisoformat(t) > one_hour_ago]
    
    if len(posts_last_hour) >= MAX_POSTS_PER_HOUR:
        return False, f"Hourly limit ({MAX_POSTS_PER_HOUR}) reached. Have {len(posts_last_hour)} posts."
    
    save_rate_data(data)
    return True, f"OK - {len(posts_last_hour)}/{MAX_POSTS_PER_HOUR} this hour"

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

def mark_published(row_num, post_id):
    """Mark post as published in sheet"""
    service = get_service()
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!F{row_num}:H{row_num}',
        valueInputOption='RAW',
        body={'values': [['YES', datetime.now().isoformat(), post_id]]}
    ).execute()

def notify_discord(msg):
    try:
        requests.post(DISCORD_WEBHOOK, json={'content': msg}, timeout=10)
    except:
        pass

def main():
    print(f"🔍 Facebook Poster - {datetime.now().strftime('%H:%M')}")
    
    # Check rate limit
    can_post, msg = check_rate_limit()
    print(f"📊 Rate check: {msg}")
    
    if not can_post:
        print(f"⏳ {msg}")
        print("   Waiting for next hour...")
        return
    
    # Get unpublished posts
    posts = get_unpublished_posts()
    print(f"📋 Found {len(posts)} unpublished posts")
    
    if not posts:
        print("✅ No posts to publish")
        return
    
    # Try to post the first one
    post = posts[0]
    print(f"\n📝 Posting #{post['id']} (Row {post['row']})...")
    
    # Check image exists
    if not post['image'] or not os.path.exists(post['image']):
        print(f"   ⏳ No image yet, skipping")
        return
    
    try:
        result = post_to_facebook(post['content'], post['image'])
        
        if 'id' in result:
            fb_post_id = result['id']
            record_post()
            mark_published(post['row'], fb_post_id)
            print(f"   ✅ Posted! ID: {fb_post_id}")
            notify_discord(f"✅ Posted #{post['id']}: {fb_post_id}")
        else:
            error = result.get('error', {}).get('message', 'Unknown error')
            print(f"   ❌ API Error: {error}")
            notify_discord(f"🚨 Error posting #{post['id']}: {error}")
    
    except Exception as e:
        print(f"   ❌ Exception: {e}")
        notify_discord(f"🚨 Exception posting #{post['id']}: {e}")

if __name__ == '__main__':
    main()
