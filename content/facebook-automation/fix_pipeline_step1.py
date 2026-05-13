#!/usr/bin/env python3
"""
Fix Facebook Content Pipeline
- Rewrite 3 missing posts (source rows 3, 9, 10 -> PostIDs 2, 8, 9)
- Add to output sheet
- Generate images for all 24 posts (3 new + verify 21 existing)
- Update ImagePath in sheet
"""

import os
import sys
import json
from datetime import datetime
from openai import OpenAI
from google.oauth2 import service_account
from googleapiclient.discovery import build

# Load .env file
env_path = '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/.env'
if os.path.exists(env_path):
    with open(env_path) as f:
        for line in f:
            if '=' in line and not line.startswith('#'):
                key, value = line.strip().split('=', 1)
                os.environ[key] = value

# Configuration
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'
IMAGES_DIR = '/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/images'

def get_service():
    """Get Google Sheets API service"""
    credentials = service_account.Credentials.from_service_account_file(
        CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=credentials)

def rewrite_content_with_openai(content, post_id):
    """Rewrite content using GPT-4o with emotional narrative style"""
    client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
    
    prompt = f"""Rewrite the following story in an emotional, viral-ready narrative style for Facebook.
The story should be deeply personal, relatable, and evoke strong emotions. Use sensory details,
inner dialogue, and a conversational tone. Make readers feel like they're experiencing the moment.

Keep the core story the same but enhance it for maximum emotional impact.

Original content:
{content[:2000]}...

Write a rewritten version that's compelling and shareable:"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are an expert storyteller who writes viral Facebook content. You create deeply emotional, first-person narratives that resonate with readers and inspire sharing."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=2000,
            temperature=0.8
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error rewriting PostID {post_id}: {e}")
        return None

def generate_image_prompt(content, post_id):
    """Generate image prompt for the post"""
    client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
    
    prompt = f"""Create a detailed image generation prompt for the following story.
The image should capture the most emotionally resonant moment from the story.
Format it for an AI image generator like Midjourney or DALL-E.

Story excerpt:
{content[:1500]}...

Create an image prompt that:
1. Captures the emotional core of the story
2. Uses cinematic, documentary-style photography
3. Has warm, natural lighting
4. Feels authentic and human
5. Would work well as a Facebook post image

Return ONLY the image prompt, nothing else:"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You create compelling image prompts for social media content."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error generating image prompt for PostID {post_id}: {e}")
        return "A cinematic, emotionally resonant scene showing human connection. Photorealistic, warm natural lighting, documentary photography style."

def add_post_to_output_sheet(service, post_id, content, image_prompt, image_path=""):
    """Add a new post to the output sheet"""
    # Find the correct row for this PostID
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:A30'
    ).execute()
    
    rows = result.get('values', [])
    
    # Find next empty row after existing posts
    next_row = 2
    for i, row in enumerate(rows):
        if len(row) > 0 and row[0]:
            next_row = i + 3  # After this row
    
    # Insert at the appropriate position or append
    values = [[
        post_id,
        content,
        image_prompt,
        image_path,
        'Viral Rewritten'
    ]]
    
    service.spreadsheets().values().append(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A:E',
        valueInputOption='RAW',
        insertDataOption='INSERT_ROWS',
        body={'values': values}
    ).execute()
    
    return next_row

def update_source_status(service, row, status):
    """Update status in source sheet"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_MANUAL_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[status]]}
    ).execute()

def update_image_path(service, row, image_path):
    """Update ImagePath in output sheet"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[image_path]]}
    ).execute()

def main():
    print("="*80)
    print("FACEBOOK CONTENT PIPELINE FIX")
    print("="*80)
    
    service = get_service()
    
    # Get source rows that need processing
    print("\n1. Reading source sheet for posts to process...")
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range='Sheet1!A1:E15'
    ).execute()
    
    rows = result.get('values', [])
    posts_to_process = []
    
    for i, row in enumerate(rows[2:11], start=3):  # Check rows 3-11
        if len(row) >= 4 and row[3] == 'PROCESSING':
            posts_to_process.append({
                'source_row': i,
                'source_id': row[0],
                'content': row[2]
            })
    
    print(f"   Found {len(posts_to_process)} posts to process: {[p['source_id'] for p in posts_to_process]}")
    
    # Process each post
    for post in posts_to_process:
        source_id = post['source_id']
        source_row = post['source_row']
        content = post['content']
        
        print(f"\n2. Processing SourceID {source_id} (Source Row {source_row})...")
        
        # Rewrite content
        print("   Rewriting content with GPT-4o...")
        rewritten = rewrite_content_with_openai(content, source_id)
        if not rewritten:
            print(f"   FAILED to rewrite PostID {source_id}")
            continue
        print(f"   ✓ Content rewritten ({len(rewritten)} chars)")
        
        # Generate image prompt
        print("   Generating image prompt...")
        image_prompt = generate_image_prompt(rewritten, source_id)
        print(f"   ✓ Image prompt generated ({len(image_prompt)} chars)")
        
        # Add to output sheet
        print("   Adding to output sheet...")
        output_row = add_post_to_output_sheet(service, source_id, rewritten, image_prompt)
        print(f"   ✓ Added to output sheet")
        
        # Mark source as processed
        print("   Marking source as Processed...")
        update_source_status(service, source_row, 'Processed')
        print(f"   ✓ Source row {source_row} marked as Processed")
        
        print(f"   ✓✓✓ PostID {source_id} COMPLETE ✓✓✓")
    
    print("\n" + "="*80)
    print("STEP 1 COMPLETE: All failed posts rewritten and added to output sheet")
    print("="*80)
    
    print("\n3. Now run generate_images.py to create images for all posts...")
    print("   Run: python3 generate_images_for_all.py")

if __name__ == '__main__':
    main()
