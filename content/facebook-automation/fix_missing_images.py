#!/usr/bin/env python3
"""
Fix missing images for Facebook Ready-to-Post sheet
Identifies rows without ImagePath and generates them
"""

import os
import sys
from pathlib import Path

# Add current directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_N8N_SHEET
from process_daily import generate_image

def main():
    print("🎨 Starting image backfill process...")
    service = get_service()
    
    # Read all data from output sheet (Ready to Post)
    # A: PostID, B: PostContent, C: ImagePrompt, D: ImagePath, E: Category, F: Published
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:F'
    ).execute()
    
    rows = result.get('values', [])
    print(f"📊 Found {len(rows)} total rows in Ready-to-Post sheet")
    
    # Filter rows that:
    # 1. Are NOT published (F=NO or empty)
    # 2. Have an image prompt (C)
    # 3. DO NOT have an image path (D) or file doesn't exist
    missing_images = []
    for i, row in enumerate(rows, start=2):
        post_id = row[0] if len(row) > 0 else str(i-1)
        prompt = row[2] if len(row) > 2 else ''
        path = row[3] if len(row) > 3 else ''
        published = row[5] if len(row) > 5 else 'NO'
        
        if published == 'NO' or published == '':
            if prompt and (not path or not os.path.exists(path)):
                missing_images.append({
                    'row': i,
                    'post_id': post_id,
                    'prompt': prompt
                })
    
    print(f"🔍 Identified {len(missing_images)} rows needing images")
    
    if not missing_images:
        print("✅ No missing images found. Everything is good.")
        return
    
    # Process a batch (let's say 10 at a time to be safe)
    batch_size = 10
    processed_count = 0
    
    for item in missing_images[:batch_size]:
        print(f"🖼️ Generating image for Post #{item['post_id']} (Row {item['row']})...")
        
        # filename is just the post_id
        image_path = generate_image(item['prompt'], item['post_id'])
        
        if image_path:
            # Update the sheet (Column D is index 3)
            # Column indices: A=0, B=1, C=2, D=3, E=4, F=5
            service.spreadsheets().values().update(
                spreadsheetId=YAL_N8N_SHEET,
                range=f'Sheet1!D{item["row"]}',
                valueInputOption='RAW',
                body={'values': [[str(image_path)]]}
            ).execute()
            print(f"   ✅ Success! Image path saved.")
            processed_count += 1
        else:
            print(f"   ⚠️ Failed to generate image for Post #{item['post_id']}")
            
    print(f"\n✅ Finished processing {processed_count} images.")
    if len(missing_images) > batch_size:
        print(f"⏳ {len(missing_images) - batch_size} more posts still need images.")
        print("   Run the script again to process the next batch.")

if __name__ == '__main__':
    main()
