#!/usr/bin/env python3
"""
Delete and repost text-only posts with images
"""

import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_N8N_SHEET
from fb_manager import FacebookPageManager
from process_daily import generate_image

fb = FacebookPageManager()
service = get_service()

# Get all published posts without images
result = service.spreadsheets().values().get(
    spreadsheetId=YAL_N8N_SHEET,
    range='Sheet1!A2:H'
).execute()

rows = result.get('values', [])

# Filter published posts that have NO image path
posts_to_fix = []
for i, row in enumerate(rows):
    row_num = i + 2
    post_id = row[0] if len(row) > 0 else ''
    content = row[1] if len(row) > 1 else ''
    prompt = row[2] if len(row) > 2 else ''
    image_path = row[3] if len(row) > 3 else ''
    published = row[5] if len(row) > 5 else 'NO'
    fb_post_id = row[7] if len(row) > 7 else ''
    
    if published == 'YES' and (not image_path or not os.path.exists(image_path)):
        posts_to_fix.append({
            'row': row_num,
            'post_id': post_id,
            'prompt': prompt,
            'fb_post_id': fb_post_id,
            'content': content
        })

print(f"🗑️  Found {len(posts_to_fix)} posts to delete and repost")
print("="*60)

# Step 1: Delete from Facebook
success_deletions = []
for p in posts_to_fix:
    print(f"\n🗑️  Deleting Post #{p['post_id']} (FB: {p['fb_post_id']})...")
    if fb.delete_post(p['fb_post_id']):
        success_deletions.append(p)
    else:
        print(f"   ⚠️ Failed to delete - will skip this one")

print(f"\n✅ Successfully deleted {len(success_deletions)} posts from Facebook")

# Step 2: Reset status in sheet
print("\n🔄 Resetting status in Google Sheet...")
for p in success_deletions:
    # Reset to unpublished (empty Published, empty Timestamp, empty FB Post ID)
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!F{p["row"]}:H{p["row"]}',
        valueInputOption='RAW',
        body={'values': [['NO', '', '']]}
    ).execute()
    print(f"   ✅ Post #{p['post_id']} (Row {p['row']}) reset to unpublished")

print(f"\n📊 Summary:")
print(f"   - Deleted: {len(success_deletions)} posts from Facebook")
print(f"   - Reset: {len(success_deletions)} rows in sheet")
print(f"   - Next: Generate images for these posts")
print(f"\n🎨 Starting image generation...")

# Step 3: Generate images for each post
with_images = []
for p in success_deletions:
    print(f"\n🖼️  Generating image for Post #{p['post_id']}...")
    image_path = generate_image(p['prompt'], p['post_id'])
    
    if image_path:
        print(f"   ✅ Image saved: {image_path}")
        # Update sheet with image path
        service.spreadsheets().values().update(
            spreadsheetId=YAL_N8N_SHEET,
            range=f'Sheet1!D{p["row"]}',
            valueInputOption='RAW',
            body={'values': [[str(image_path)]]}
        ).execute()
        with_images.append({**p, 'image_path': str(image_path)})
    else:
        print(f"   ⚠️ Failed to generate image for Post #{p['post_id']}")

print(f"\n✅ Image generation complete!")
print(f"   - Successfully generated: {len(with_images)} images")
print(f"   - Failed: {len(success_deletions) - len(with_images)}")
print(f"\n📋 These posts will now be picked up by the next posting cron (15 min).")
print("   They'll be published with images. ✨")
