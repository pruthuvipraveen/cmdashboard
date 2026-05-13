#!/usr/bin/env python3
"""
Bulk Facebook Poster with Image Generation
- Posts 4x per hour (every 15 minutes)
- Generates missing images using Nano Banana
- Sends Discord notifications
"""

import os
import sys
import json
import time
from pathlib import Path
from datetime import datetime, timedelta

# Add parent dir to path
sys.path.insert(0, '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation')

from google_sheets_integration import get_service, YAL_N8N_SHEET
import subprocess

DISCORD_WEBHOOK = os.environ.get('DISCORD_WEBHOOK', '')
images_dir = '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/images'

def send_discord(message):
    """Send notification to Discord"""
    if not DISCORD_WEBHOOK:
        print(f"[DISCORD] {message}")
        return
    try:
        import requests
        requests.post(DISCORD_WEBHOOK, json={"content": message})
    except:
        print(f"[DISCORD] {message}")

def generate_image(row_num, prompt, image_num):
    """Generate image using Nano Banana"""
    output_path = f"{images_dir}/{image_num}"
    
    # Create enhanced prompt
    enhanced_prompt = f"Cinematic emotionally resonant scene: {prompt[:300]}, photorealistic, warm natural lighting, intimate portrait style, 1:1 aspect ratio"
    
    cmd = [
        "python3", 
        "/Users/pruthuvipraveen/.openclaw/workspace/skills/nano-banana-pro/generate.py",
        enhanced_prompt,
        "--output", output_path,
        "--aspect-ratio", "1:1",
        "--skip-cache"
    ]
    
    print(f"Generating image for row {row_num}...")
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        if os.path.exists(output_path):
            print(f"✅ Generated: {output_path}")
            return output_path
        else:
            print(f"❌ Failed to generate image for row {row_num}")
            return None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def update_sheet_with_image(row_num, image_path):
    """Update Google Sheet with image path"""
    try:
        service = get_service()
        body = {'values': [[image_path]]}
        service.spreadsheets().values().update(
            spreadsheetId=YAL_N8N_SHEET,
            range=f'Sheet1!E{row_num}',
            valueInputOption='RAW',
            body=body
        ).execute()
        return True
    except Exception as e:
        print(f"❌ Failed to update sheet: {e}")
        return False

def post_single_row(row_num):
    """Post a single row using fb_manager"""
    try:
        result = subprocess.run(
            ["python3", "fb_manager.py", "post", str(row_num)],
            cwd="/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation",
            capture_output=True,
            text=True,
            timeout=60
        )
        return "success" in result.stdout.lower() or "posted" in result.stdout.lower()
    except Exception as e:
        print(f"❌ Post error: {e}")
        return False

def get_unpublished_posts():
    """Get list of unpublished posts"""
    service = get_service()
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A585:L736'  # 151 posts
    ).execute()
    
    rows = result.get('values', [])
    unpublished = []
    
    for i, row in enumerate(rows, 585):
        if len(row) < 3 or not row[2]:
            continue
        
        published_val = row[6].strip().upper() if len(row) > 6 and row[6] else ''
        is_published = published_val == 'YES' or (len(published_val) > 8 and published_val[:4].isdigit())
        
        if not is_published:
            has_image = len(row) > 4 and row[4] and row[4].strip() and row[4] != 'Viral Rewritten'
            prompt = row[3] if len(row) > 3 and row[3] and row[3] != 'Viral Rewritten' else row[2]
            
            unpublished.append({
                'row': i,
                'title': row[1][:60] if len(row) > 1 and row[1] else 'No title',
                'prompt': prompt[:400],
                'has_image': has_image,
                'image_path': row[4] if has_image else None
            })
    
    return unpublished

def main():
    print("=" * 60)
    print("BULK FACEBOOK POSTER")
    print("=" * 60)
    
    send_discord("🚀 **Bulk Posting Started**\n📊 Target: 151 posts\n⏱️ Rate: 4 posts/hour (every 15 min)")
    
    # Get all unpublished posts
    posts = get_unpublished_posts()
    print(f"\nFound {len(posts)} unpublished posts")
    
    posted_count = 0
    failed_count = 0
    
    for post in posts:
        row_num = post['row']
        print(f"\n{'='*60}")
        print(f"Processing Row {row_num}: {post['title']}...")
        
        # Generate image if missing
        if not post['has_image']:
            image_num = row_num - 526
            image_path = generate_image(row_num, post['prompt'], image_num)
            
            if image_path:
                # Wait 2 seconds before updating sheet (rate limit)
                time.sleep(2)
                if update_sheet_with_image(row_num, image_path):
                    post['image_path'] = image_path
                    post['has_image'] = True
            else:
                print(f"⚠️ Skipping row {row_num} - no image")
                failed_count += 1
                continue
        
        # Wait 3 seconds before posting (rate limit)
        time.sleep(3)
        
        # Post to Facebook
        if post_single_row(row_num):
            posted_count += 1
            print(f"✅ Posted row {row_num}")
            send_discord(f"✅ Posted: Row {row_num} - {post['title'][:50]}... ({posted_count}/151)")
        else:
            failed_count += 1
            print(f"❌ Failed to post row {row_num}")
        
        # Wait 15 minutes before next post (900 seconds)
        # But only if there are more posts
        if row_num < posts[-1]['row']:
            next_time = datetime.now() + timedelta(minutes=15)
            print(f"\n⏱️  Next post at {next_time.strftime('%H:%M:%S')}")
            print(f"📊 Progress: {posted_count} posted, {failed_count} failed, {len(posts) - posted_count - failed_count} remaining")
            time.sleep(900)  # 15 minutes
    
    # Final summary
    summary = f"""
🎉 **Bulk Posting Complete!**
✅ Posted: {posted_count}
❌ Failed: {failed_count}
📊 Total: {posted_count + failed_count}/151
"""
    print(summary)
    send_discord(summary)

if __name__ == "__main__":
    main()
