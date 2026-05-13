#!/usr/bin/env python3
"""
Standalone image generator for processed posts
Run this separately after process_daily.py completes
"""

import warnings
warnings.filterwarnings('ignore', category=Warning)

import os
import sys
sys.path.insert(0, '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation')

from pathlib import Path
from datetime import datetime
from google_sheets_integration import get_service

# Sheet IDs
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def get_posts_needing_images(service):
    """Find posts that have been rewritten but have no image yet"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:H100'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    
    for i, row in enumerate(rows, start=2):
        if len(row) > 4 and row[4]:  # Has content
            image_path = row[6] if len(row) > 6 else ''
            if not image_path or image_path == '':
                posts.append({
                    'row': i,
                    'post_id': row[0] if len(row) > 0 else '',
                    'content': row[4],
                    'image_prompt': row[5] if len(row) > 5 else ''
                })
    
    return posts

def update_image_path(service, row, image_path):
    """Update the image path in the sheet"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!G{row}',
        valueInputOption='RAW',
        body={'values': [[image_path]]}
    ).execute()

def generate_image_nano_banana(prompt, filename):
    """Generate image using Nano Banana Pro"""
    try:
        import subprocess
        skill_path = "/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro"
        images_dir = Path(__file__).parent / "images"
        images_dir.mkdir(exist_ok=True)
        
        output_path = images_dir / filename
        
        cmd = [
            "uv", "run", f"{skill_path}/scripts/generate_image.py",
            "--prompt", prompt,
            "--filename", str(output_path),
            "--resolution", "1K"
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)  # 5 min timeout
        
        if result.returncode == 0 and output_path.exists():
            return str(output_path)
        return None
    except Exception as e:
        print(f"   Error: {e}")
        return None

def main():
    print("="*60)
    print("🎨 IMAGE GENERATION WORKFLOW")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*60)
    
    service = get_service()
    
    # Find posts needing images
    posts = get_posts_needing_images(service)
    print(f"\n📊 Found {len(posts)} posts needing images")
    
    if not posts:
        print("   Nothing to generate. Exiting.")
        return
    
    generated = 0
    failed = 0
    
    for post in posts:
        print(f"\n📝 Post {post['post_id']}:")
        
        # Generate image
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        filename = f"{timestamp}-post-{post['post_id']}.png"
        
        prompt = post['image_prompt'] or f"A cinematic, emotionally resonant scene from: {post['content'][:100]}"
        
        print(f"   Generating: {filename}")
        image_path = generate_image_nano_banana(prompt, filename)
        
        if image_path:
            update_image_path(service, post['row'], image_path)
            print(f"   ✅ Saved: {image_path}")
            generated += 1
        else:
            print(f"   ❌ Failed to generate")
            failed += 1
    
    print(f"\n📊 Summary: {generated} generated, {failed} failed")
    print(f"   Next run will pick up remaining posts")

if __name__ == '__main__':
    main()