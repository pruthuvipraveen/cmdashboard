#!/usr/bin/env python3
"""
Generate images for published posts missing images
Uses Nano Banana 2 (gemini-3.1-flash-image-preview)
Updates Facebook posts and Google Sheet
"""

import sys
import json
import base64
import hashlib
from pathlib import Path
from datetime import datetime

sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_N8N_SHEET

# Discord webhook for notifications
DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1468974832061382719/MfKLhuWIm9DX19won6wDj5nqayqVUz52ntucDJgFNcjWI5invePHXsvwLRffEzX5E1Lt"

def notify_discord(message):
    """Send notification to Discord"""
    import requests
    try:
        requests.post(DISCORD_WEBHOOK, json={"content": message}, timeout=10)
    except:
        pass

def get_api_key():
    """Get Gemini API key from OpenClaw config"""
    config_path = Path.home() / ".openclaw" / "openclaw.json"
    if config_path.exists():
        with open(config_path) as f:
            config = json.load(f)
            return config.get("skills", {}).get("entries", {}).get("nano-banana-pro", {}).get("apiKey")
    return None

def generate_image_nano_banana_2(prompt, output_path):
    """Generate image using Nano Banana 2 (gemini-3.1-flash-image-preview)"""
    import requests
    
    api_key = get_api_key()
    if not api_key:
        raise ValueError("Gemini API key not found in OpenClaw config")
    
    # Nano Banana 2 endpoint
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent?key={api_key}"
    
    headers = {"Content-Type": "application/json"}
    
    data = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "responseModalities": ["Text", "Image"]
        }
    }
    
    response = requests.post(url, headers=headers, json=data)
    
    if response.status_code != 200:
        raise Exception(f"API returned {response.status_code}: {response.text}")
    
    result = response.json()
    
    # Extract image data
    candidates = result.get("candidates", [])
    if not candidates:
        raise Exception("No candidates in response")
    
    content = candidates[0].get("content", {})
    parts = content.get("parts", [])
    
    image_data = None
    for part in parts:
        if "inlineData" in part:
            image_data = part["inlineData"].get("data")
            break
    
    if not image_data:
        raise Exception("No image data in response")
    
    # Decode and save
    image_bytes = base64.b64decode(image_data)
    
    output_file = Path(output_path)
    output_file.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_file, "wb") as f:
        f.write(image_bytes)
    
    return str(output_file)

def get_published_posts_without_images(service):
    """Find posts that are published but missing images"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:H'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    
    for i, row in enumerate(rows, start=2):
        if len(row) < 7:
            continue
        
        post_id = row[0]
        content = row[1] if len(row) > 1 else ''
        prompt = row[2] if len(row) > 2 else ''
        image_path = row[3] if len(row) > 3 else ''
        published = row[6]
        fb_post_id = row[7] if len(row) > 7 else ''
        
        # Published (has date) but no image
        if published and published != 'NO' and not image_path and content:
            posts.append({
                'row': i,
                'post_id': post_id,
                'content': content,
                'prompt': prompt,
                'published_date': published,
                'fb_post_id': fb_post_id
            })
    
    return posts

def update_sheet_with_image(service, row, image_path):
    """Update the ImagePath column in the sheet"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[image_path]]}
    ).execute()

def main():
    """Main workflow to generate missing images"""
    print("="*60)
    print("🎨 NANO BANANA 2 - Image Generation for Missing Posts")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*60)
    
    service = get_service()
    
    # Find published posts without images
    posts = get_published_posts_without_images(service)
    print(f"\n📊 Found {len(posts)} published posts without images")
    
    if not posts:
        print("   Nothing to process. Exiting.")
        return
    
    # Process each post
    results = []
    for post in posts:
        print(f"\n📝 Processing Post #{post['post_id']} (Row {post['row']})")
        print(f"   Published: {post['published_date'][:10]}")
        
        try:
            # Generate image using Nano Banana 2
            print("   🎨 Generating image with Nano Banana 2...")
            
            # Create filename
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"nb2_{post['post_id']}_{timestamp}.jpg"
            output_path = Path(__file__).parent / "images" / filename
            
            # Use existing prompt or generate one from content
            prompt = post['prompt'] if post['prompt'] else f"A cinematic, emotionally resonant scene: {post['content'][:200]}..."
            
            image_path = generate_image_nano_banana_2(prompt, output_path)
            print(f"   ✅ Image saved: {image_path}")
            
            # Update sheet
            update_sheet_with_image(service, post['row'], image_path)
            print(f"   ✅ Sheet updated")
            
            # Note about Facebook (can't edit published posts)
            print("   ℹ️  Note: Facebook posts cannot be edited to add images after publishing")
            print("      Consider: Posting image as a comment, or deleting & reposting")
            
            results.append({
                'post_id': post['post_id'],
                'row': post['row'],
                'success': True,
                'image_path': image_path
            })
            
        except Exception as e:
            print(f"   ❌ Failed: {e}")
            results.append({
                'post_id': post['post_id'],
                'row': post['row'],
                'success': False,
                'error': str(e)
            })
    
    # Summary
    success_count = sum(1 for r in results if r['success'])
    
    summary = f"""🎨 Nano Banana 2 Image Generation Complete

✅ Successfully generated: {success_count}/{len(posts)} images
💰 Cost savings: Using gemini-3.1-flash-image-preview (cost-efficient for 1K images)
📁 Images saved to: facebook-automation/images/
📋 Sheets updated: {success_count} rows

⚠️ Note: Published Facebook posts cannot be edited to add images.
   Options:
   1. Post images as comments on the existing posts
   2. Delete and repost (requires manual action due to rate limits)
   3. Future posts will include images automatically
"""
    
    print(f"\n{summary}")
    notify_discord(summary)

if __name__ == '__main__':
    main()
