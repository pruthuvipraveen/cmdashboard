#!/usr/bin/env python3
"""
Retry Failed Posts - Reprocess and repost content that previously failed

Usage:
    python3 retry_failed.py              # List all failed posts
    python3 retry_failed.py retry-all    # Retry all failed posts
    python3 retry_failed.py retry <id>   # Retry specific post by ID
"""

import os
import sys
import json
from pathlib import Path
from datetime import datetime

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from google.oauth2 import service_account
from googleapiclient.discovery import build
import warnings
warnings.filterwarnings('ignore')

# Config
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'
IMAGES_DIR = Path(__file__).parent / 'images'

def get_sheets_service():
    """Get Google Sheets service"""
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=creds)

def get_failed_posts():
    """Get all posts marked as FAILED from the sheet"""
    service = get_sheets_service()
    
    result = service.spreadsheets().values().get(
        spreadsheetId=N8N_SHEET,
        range='Sheet1!A2:J'
    ).execute()
    
    rows = result.get('values', [])
    failed = []
    
    for i, row in enumerate(rows, start=2):
        published_val = row[5] if len(row) > 5 else ''
        if published_val == 'FAILED':
            failed.append({
                'row': i,
                'PostID': row[0] if len(row) > 0 else '',
                'PostContent': row[1] if len(row) > 1 else '',
                'ImagePath': row[3] if len(row) > 3 else '',
                'Error': row[7] if len(row) > 7 else 'Unknown error',
                'FailedAt': row[6] if len(row) > 6 else ''
            })
    
    return failed

def generate_image_for_post(post_data):
    """Generate missing image for a post using Nano Banana Pro"""
    import subprocess
    
    post_id = post_data['PostID']
    content = post_data['PostContent']
    
    print(f"\n🎨 Generating image for Post #{post_id}...")
    
    # Create image prompt from content - make it animal-themed
    prompt = f"Adorable animal photo: {content[:300]}. Style: Cute, heartwarming, high quality photograph, warm lighting."
    
    # Generate image using Nano Banana Pro skill
    image_path = IMAGES_DIR / f"post_{post_id}_retry.jpg"
    
    try:
        # Use Nano Banana Pro via uv
        skill_script = "/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py"
        result = subprocess.run(
            ["uv", "run", skill_script, "--prompt", prompt, "--filename", str(image_path), "--resolution", "1K"],
            capture_output=True,
            text=True,
            timeout=120
        )
        
        if result.returncode == 0 and os.path.exists(image_path):
            print(f"   ✅ Image generated: {image_path}")
            return str(image_path)
        else:
            print(f"   ❌ Image generation failed: {result.stderr[:200]}")
            return None
    except Exception as e:
        print(f"   ❌ Error generating image: {e}")
        return None

def update_sheet_image_path(row, image_path):
    """Update the image path in the Google Sheet"""
    service = get_sheets_service()
    
    service.spreadsheets().values().update(
        spreadsheetId=N8N_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[image_path]]}
    ).execute()
    
    print(f"   📋 Updated image path in sheet (Row {row})")

def reset_post_status(row):
    """Reset post status from FAILED to NO so it can be retried"""
    service = get_sheets_service()
    
    service.spreadsheets().values().update(
        spreadsheetId=N8N_SHEET,
        range=f'Sheet1!F{row}:H{row}',
        valueInputOption='RAW',
        body={'values': [['NO', '', '']]}
    ).execute()
    
    print(f"   📋 Reset status to NO (Row {row})")

def list_failed():
    """List all failed posts"""
    failed = get_failed_posts()
    
    if not failed:
        print("✅ No failed posts found!")
        return
    
    print(f"\n📋 Found {len(failed)} failed post(s):\n")
    print(f"{'Post ID':<10} {'Row':<6} {'Error':<40} {'Failed At'}")
    print("-" * 80)
    
    for post in failed:
        error_short = post['Error'][:37] + '...' if len(post['Error']) > 40 else post['Error']
        print(f"{post['PostID']:<10} {post['row']:<6} {error_short:<40} {post['FailedAt'][:19]}")
    
    print(f"\n💡 Run 'python3 retry_failed.py retry-all' to retry all failed posts")

def retry_all():
    """Retry all failed posts"""
    failed = get_failed_posts()
    
    if not failed:
        print("✅ No failed posts to retry!")
        return
    
    print(f"\n🔄 Retrying {len(failed)} failed post(s)...\n")
    
    fixed_count = 0
    
    for post in failed:
        post_id = post['PostID']
        row = post['row']
        error = post['Error']
        
        print(f"\n📌 Post #{post_id} (Row {row})")
        print(f"   Previous error: {error}")
        
        # Check if it's an image issue
        if 'Image' in error or 'image' in error:
            # Generate new image
            new_image_path = generate_image_for_post(post)
            
            if new_image_path:
                # Update sheet with new image path
                update_sheet_image_path(row, new_image_path)
                # Reset status to NO
                reset_post_status(row)
                fixed_count += 1
                print(f"   ✅ Fixed and queued for retry")
            else:
                print(f"   ❌ Could not fix - still failed")
        else:
            # For non-image errors, just reset and let it try again
            reset_post_status(row)
            fixed_count += 1
            print(f"   ✅ Reset for retry")
    
    print(f"\n📊 Summary: {fixed_count}/{len(failed)} posts fixed and queued for retry")
    print(f"   Next cron run will attempt to post them")

def retry_specific(post_id):
    """Retry a specific post by ID"""
    failed = get_failed_posts()
    
    post = None
    for p in failed:
        if p['PostID'] == str(post_id):
            post = p
            break
    
    if not post:
        print(f"❌ Post #{post_id} not found in failed list")
        return
    
    print(f"\n🔄 Retrying Post #{post_id}...")
    print(f"   Previous error: {post['Error']}")
    
    # Generate new image
    new_image_path = generate_image_for_post(post)
    
    if new_image_path:
        update_sheet_image_path(post['row'], new_image_path)
        reset_post_status(post['row'])
        print(f"\n✅ Post #{post_id} fixed and queued for retry")
    else:
        print(f"\n❌ Could not fix Post #{post_id}")

if __name__ == '__main__':
    if len(sys.argv) < 2:
        list_failed()
    elif sys.argv[1] == 'list':
        list_failed()
    elif sys.argv[1] == 'retry-all':
        retry_all()
    elif sys.argv[1] == 'retry' and len(sys.argv) > 2:
        retry_specific(sys.argv[2])
    else:
        print("Usage:")
        print("  python3 retry_failed.py              # List failed posts")
        print("  python3 retry_failed.py list         # List failed posts")
        print("  python3 retry_failed.py retry-all    # Retry all failed posts")
        print("  python3 retry_failed.py retry <id>   # Retry specific post")
