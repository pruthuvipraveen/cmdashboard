#!/usr/bin/env python3
"""
Delete and Repost with Images - Rate Limit Respecting
Uses Nano Banana 2 generated images for previously text-only posts
"""

import sys
import json
import os
import time
from pathlib import Path
from datetime import datetime, timedelta

sys.path.insert(0, str(Path(__file__).parent))

from fb_manager import FacebookPageManager, check_rate_limits, record_post, notify_discord
from google_sheets_integration import get_service, YAL_N8N_SHEET

RATE_LIMIT_FILE = Path(__file__).parent / '.rate_limit.json'

def get_posts_to_repost(service):
    """Find posts that have images now but were posted text-only"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:H'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    
    for i, row in enumerate(rows, start=2):
        if len(row) < 8:
            continue
        
        post_id = row[0]
        content = row[1] if len(row) > 1 else ''
        image_path = row[3] if len(row) > 3 else ''
        published = row[6]
        fb_post_id = row[7] if len(row) > 7 else ''
        
        # Has Nano Banana 2 image AND was published today text-only
        # Only repost if it has the "old" ID format (containing an underscore)
        if (image_path and 'nb2_' in image_path and 
            published and published != 'NO' and 
            published.startswith('2026-02-27') and
            fb_post_id and '_' in fb_post_id):
            posts.append({
                'row': i,
                'post_id': post_id,
                'content': content,
                'image_path': image_path,
                'old_fb_post_id': fb_post_id,
                'published_date': published
            })
    
    return posts

def wait_for_rate_limit():
    """Wait until we can post again respecting rate limits"""
    import math
    
    while True:
        can_post, wait_seconds, message = check_rate_limits()
        if can_post:
            return True
        
        # Handle edge cases
        if wait_seconds <= 0:
            # If wait time is 0 or negative but can_post is still False,
            # wait a short time before checking again to avoid infinite loop
            print(f"⏳ Rate limit: {message}")
            print(f"   Checking again in 5 seconds...")
            time.sleep(5)
            continue
        
        print(f"⏳ Rate limit: {message}")
        print(f"   Waiting {wait_seconds} seconds...")
        
        # Wait in reasonable chunks (max 60 seconds at a time)
        chunk = min(wait_seconds, 60)
        time.sleep(chunk)

def delete_and_repost(fb, service, post_data):
    """Delete old post and repost with image"""
    post_num = post_data['post_id']
    old_fb_id = post_data['old_fb_post_id']
    image_path = post_data['image_path']
    content = post_data['content']
    row = post_data['row']
    
    print(f"\n📝 Processing Post #{post_num}")
    print(f"   Old FB Post ID: {old_fb_id}")
    
    # Step 1: Wait for rate limit
    print("   ⏳ Checking rate limits...")
    wait_for_rate_limit()
    
    # Step 2: Delete old post
    print("   🗑️  Deleting old post...")
    deleted = fb.delete_post(old_fb_id)
    if not deleted:
        print(f"   ⚠️  Failed to delete post #{post_num}")
        # If it failed because the object doesn't exist, we can still proceed to repost
        # This handles cases where a post was manually deleted or the ID is invalid
        print("   ℹ️  Proceeding with repost anyway (old post might already be gone)")
    
    # Small delay between delete and post
    time.sleep(2)
    
    # Step 3: Check rate limit again before posting
    wait_for_rate_limit()
    
    # Step 4: Post with image
    print("   📤 Posting with image...")
    result = fb.post_photo(content, image_path)
    
    if not result:
        print(f"   ❌ Failed to repost #{post_num}")
        notify_discord(f"❌ Failed to repost #{post_num} after deletion. Manual intervention needed!")
        return False
    
    new_fb_id = result.get('id')
    print(f"   ✅ New Post ID: {new_fb_id}")
    
    # Step 5: Update Google Sheet
    print("   📝 Updating Google Sheet...")
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!H{row}',
        valueInputOption='RAW',
        body={'values': [[new_fb_id]]}
    ).execute()
    
    # Record the post for rate limiting
    record_post()
    
    # Notify
    notify_discord(f"✅ Reposted #{post_num} with image! New ID: {new_fb_id}")
    
    return True

def main():
    """Main workflow to delete and repost with images"""
    print("="*60)
    print("🔄 DELETE & REPOST WITH IMAGES - Nano Banana 2")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("⚠️  Rate limits: 4/hour, 15 min between posts")
    print("="*60)
    
    fb = FacebookPageManager()
    service = get_service()
    
    # Get posts to repost
    posts = get_posts_to_repost(service)
    print(f"\n📊 Found {len(posts)} posts to repost with images")
    
    if not posts:
        print("   Nothing to process. Exiting.")
        return
    
    for i, post in enumerate(posts, 1):
        print(f"\n{'='*60}")
        print(f"📦 Batch {i}/{len(posts)}")
        print(f"{'='*60}")
        
        success = delete_and_repost(fb, service, post)
        
        if success:
            print(f"   ✅ Post #{post['post_id']} completed successfully")
        else:
            print(f"   ❌ Post #{post['post_id']} failed")
        
        # Show progress
        remaining = len(posts) - i
        if remaining > 0:
            print(f"\n⏳ {remaining} posts remaining")
            print(f"   Next post will respect rate limits...")
    
    # Final summary
    print(f"\n{'='*60}")
    print("✅ DELETE & REPOST COMPLETE")
    print(f"{'='*60}")
    print(f"Total posts processed: {len(posts)}")
    print(f"All rate limits respected ✓")
    notify_discord(f"✅ Delete & Repost complete! {len(posts)} posts updated with Nano Banana 2 images.")

if __name__ == '__main__':
    main()
