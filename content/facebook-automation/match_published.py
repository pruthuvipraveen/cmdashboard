#!/usr/bin/env python3
"""Match published Facebook posts with Google Sheet and update status"""

import warnings
warnings.filterwarnings('ignore')

from google.oauth2 import service_account
from googleapiclient.discovery import build
import requests

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

PAGE_ID = "733364306524792"
ACCESS_TOKEN = "EAAeg7ZCNGghUBQtQZBsQrPS087nF0YrtrkmoIhTp6wZAdSgozantGFmAu4ynU3n5mrjz5vx4CsPAhty0tAyHdnLleKVVb7sRtxSbjlOAA0HE4jkKdeJBebh7sNDxQ4wb8xehm9dQivgCRCP1ZACIgOQIfkiIOtblSmks6XUlkDEwVgzLyhYWblZBtctfqMjSawa69PvO3w8Qxgk6KY4OR"

def get_service():
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=creds)

def get_facebook_posts():
    """Get all posts from Facebook page"""
    url = f"https://graph.facebook.com/v18.0/{PAGE_ID}/posts"
    params = {
        "access_token": ACCESS_TOKEN,
        "limit": 100,
        "fields": "id,message,created_time"
    }
    
    response = requests.get(url, params=params)
    result = response.json()
    
    posts = []
    for post in result.get('data', []):
        if post.get('message'):
            posts.append({
                'id': post['id'],
                'message': post['message'],
                'created_time': post.get('created_time', '')
            })
    return posts

def normalize_text(text):
    """Normalize text for comparison"""
    return ' '.join(text.lower().split())[:100]  # First 100 chars normalized

def match_posts():
    service = get_service()
    
    print("Fetching Facebook posts...")
    fb_posts = get_facebook_posts()
    print(f"Found {len(fb_posts)} posts on Facebook")
    
    print("\nFetching Google Sheet posts...")
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:I'
    ).execute()
    
    sheet_rows = result.get('values', [])
    print(f"Found {len(sheet_rows)} posts in Google Sheet")
    
    # Normalize Facebook posts for matching
    fb_normalized = {}
    for post in fb_posts:
        key = normalize_text(post['message'])
        fb_normalized[key] = post
    
    # Match and update
    updates = []
    matched_count = 0
    
    for i, row in enumerate(sheet_rows, start=2):
        while len(row) < 9:
            row.append('')
        
        post_id = row[0]
        content = row[1] if len(row) > 1 else ''
        current_fb_id = row[8] if len(row) > 8 else ''
        current_published = row[6] if len(row) > 6 else ''
        
        if not content:
            continue
        
        # Check if this content matches a Facebook post
        content_key = normalize_text(content)
        matched = False
        
        # Try exact match first
        if content_key in fb_normalized:
            fb_post = fb_normalized[content_key]
            matched = True
        else:
            # Try partial match (first 80 chars)
            short_key = content_key[:80]
            for fb_key, fb_post in fb_normalized.items():
                if short_key in fb_key or fb_key[:80] in content_key:
                    matched = True
                    break
        
        if matched and not current_fb_id:
            updates.append({
                'range': f'Sheet1!G{i}:I{i}',
                'values': [['YES', fb_post['created_time'], fb_post['id']]]
            })
            matched_count += 1
            print(f"  Row {i} (PostID {post_id}): MATCHED → {fb_post['id']}")
    
    print(f"\nTotal matches found: {matched_count}")
    
    if updates:
        print(f"\nUpdating {len(updates)} rows...")
        # Batch update in groups of 10
        for batch_start in range(0, len(updates), 10):
            batch = updates[batch_start:batch_start + 10]
            service.spreadsheets().values().batchUpdate(
                spreadsheetId=YAL_N8N_SHEET,
                body={
                    'valueInputOption': 'RAW',
                    'data': batch
                }
            ).execute()
            print(f"  Updated batch {batch_start//10 + 1}")
    
    # Final count
    result2 = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!G2:G'
    ).execute()
    
    pub_values = result2.get('values', [])
    unpublished = sum(1 for v in pub_values if not v or v[0].upper() != 'YES')
    published = len(pub_values) - unpublished
    
    print("\n" + "="*50)
    print("UPDATE COMPLETE")
    print("="*50)
    print(f"Total posts: {len(sheet_rows)}")
    print(f"  - Published (verified on Facebook): {published}")
    print(f"  - Unpublished (ready to post): {unpublished}")

if __name__ == '__main__':
    match_posts()
