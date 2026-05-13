#!/usr/bin/env python3
"""
Generate images for ALL posts in the output sheet
Uses Nano Banana Pro skill via subprocess
"""

import os
import sys
import subprocess
from datetime import datetime
from google.oauth2 import service_account
from googleapiclient.discovery import build

# Configuration
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'
IMAGES_DIR = '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/images'
NANO_BANANA_SCRIPT = '/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py'

def get_service():
    """Get Google Sheets API service"""
    credentials = service_account.Credentials.from_service_account_file(
        CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=credentials)

def generate_image_with_nano_banana(prompt, filename):
    """Generate image using Nano Banana Pro skill"""
    # Load API key from .env file
    api_key = None
    env_path = '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/.env'
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                if line.startswith('GEMINI_API_KEY='):
                    api_key = line.strip().split('=', 1)[1]
                    break
    
    if not api_key:
        print("   ✗ GEMINI_API_KEY not found in .env")
        return None
    
    cmd = [
        'uv', 'run', NANO_BANANA_SCRIPT,
        '--prompt', prompt,
        '--filename', filename,
        '--resolution', '1K',
        '--api-key', api_key
    ]
    
    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=300,  # 5 minute timeout
            cwd='/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation'
        )
        
        if result.returncode == 0:
            print(f"   ✓ Image generated: {filename}")
            return os.path.join(IMAGES_DIR, filename)
        else:
            print(f"   ✗ Failed to generate image: {result.stderr}")
            return None
    except subprocess.TimeoutExpired:
        print(f"   ✗ Timeout generating image")
        return None
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return None

def update_image_path(service, row, image_path):
    """Update ImagePath in output sheet (Column D)"""
    try:
        service.spreadsheets().values().update(
            spreadsheetId=YAL_N8N_SHEET,
            range=f'Sheet1!D{row}',
            valueInputOption='RAW',
            body={'values': [[image_path]]}
        ).execute()
        return True
    except Exception as e:
        print(f"   ✗ Failed to update sheet: {e}")
        return False

def main():
    print("="*80)
    print("GENERATING IMAGES FOR ALL POSTS")
    print("="*80)
    
    service = get_service()
    
    # Read all posts from output sheet
    print("\n1. Reading output sheet...")
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:E50'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    
    for i, row in enumerate(rows, start=2):
        if len(row) >= 3 and row[0] and row[2]:  # Has PostID and ImagePrompt
            posts.append({
                'row': i,
                'post_id': row[0],
                'image_prompt': row[2],
                'image_path': row[3] if len(row) > 3 else ''
            })
    
    print(f"   Found {len(posts)} posts with image prompts")
    
    # Track statistics
    generated = 0
    skipped = 0
    failed = 0
    
    # Generate images for each post
    for post in posts:
        post_id = post['post_id']
        row = post['row']
        prompt = post['image_prompt']
        existing_path = post['image_path']
        
        print(f"\n2. Processing PostID {post_id} (Row {row})...")
        
        # Check if image already exists and is valid
        if existing_path and os.path.exists(existing_path):
            print(f"   ✓ Image already exists: {existing_path}")
            skipped += 1
            continue
        
        # Generate new image
        timestamp = datetime.now().strftime('%Y%m%d-%H%M%S')
        filename = f"{timestamp}-post-{post_id}.png"
        
        print(f"   Generating image with Nano Banana Pro...")
        print(f"   Prompt preview: {prompt[:80]}...")
        
        image_path = generate_image_with_nano_banana(prompt, filename)
        
        if image_path:
            # Update sheet with new path
            print(f"   Updating sheet...")
            if update_image_path(service, row, image_path):
                print(f"   ✓ Sheet updated with image path")
                generated += 1
            else:
                failed += 1
        else:
            failed += 1
            print(f"   ✗ Will retry on next run")
    
    # Print summary
    print("\n" + "="*80)
    print("IMAGE GENERATION SUMMARY")
    print("="*80)
    print(f"Total posts processed: {len(posts)}")
    print(f"Images generated:      {generated}")
    print(f"Images skipped (exist): {skipped}")
    print(f"Failed:                {failed}")
    print(f"Total with images:     {generated + skipped}")
    print("="*80)
    
    if failed > 0:
        print(f"\n⚠ {failed} images failed. Run this script again to retry.")
        sys.exit(1)
    else:
        print("\n✓ ALL IMAGES GENERATED SUCCESSFULLY!")
        sys.exit(0)

if __name__ == '__main__':
    main()
