#!/usr/bin/env python3
"""
Re-process Facebook posts from source sheet (rows 11-25)
Rewrite with GPT-4o style and update output sheet (rows 17-32)
"""

import os
import sys
import json
import warnings
from datetime import datetime
from pathlib import Path

warnings.filterwarnings('ignore')

sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_MANUAL_SHEET, YAL_N8N_SHEET
from google.oauth2 import service_account
from googleapiclient.discovery import build

def read_source_rows(service, start_row=11, end_row=25):
    """Read specific rows from source sheet"""
    range_str = f'Sheet1!A{start_row}:E{end_row}'
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range=range_str
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=start_row):
        if len(row) >= 3 and row[2] and row[2].strip():
            posts.append({
                'row': i,
                'SourceID': row[0] if len(row) > 0 else str(i-1),
                'PostTitle': row[1] if len(row) > 1 else '',
                'PostContent': row[2],
                'Status': row[3] if len(row) > 3 else ''
            })
    return posts

def read_output_rows(service, start_row=17, end_row=32):
    """Read specific rows from output sheet to check current state"""
    range_str = f'Sheet1!A{start_row}:I{end_row}'
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range=range_str
    ).execute()
    
    rows = result.get('values', [])
    return rows

def rewrite_with_openai(source_content, title=""):
    """Rewrite content using OpenAI GPT-4o"""
    try:
        import openai
        
        # Get API key from environment
        api_key = os.environ.get('OPENAI_API_KEY')
        if not api_key:
            # Try to load from common locations
            env_paths = [
                Path.home() / '.openclaw' / '.env',
                Path(__file__).parent / '.env',
                Path.cwd() / '.env'
            ]
            for env_path in env_paths:
                if env_path.exists():
                    with open(env_path) as f:
                        for line in f:
                            if line.startswith('OPENAI_API_KEY='):
                                api_key = line.split('=', 1)[1].strip().strip('"').strip("'")
                                break
                if api_key:
                    break
        
        if not api_key:
            raise ValueError("OpenAI API key not found")
        
        client = openai.OpenAI(api_key=api_key)
        source_word_count = len(source_content.split())
        
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are an expert storyteller who rewrites viral content into emotionally engaging Facebook posts while preserving all details and maintaining similar word count."},
                {"role": "user", "content": f"""Rewrite this viral Facebook post into an emotionally engaging story format:

SOURCE CONTENT:
{source_content}

TITLE: {title}
SOURCE WORD COUNT: {source_word_count}

REQUIREMENTS:
1. Start with a strong hook ("Some moments stop you in your tracks...")
2. Tell a personal, emotional narrative  
3. Include specific sensory details
4. Build to an emotional revelation
5. End with a thought-provoking question
6. CRITICAL: PRESERVE THE FULL LENGTH - aim for similar word count to source ({source_word_count} words), do NOT condense, shorten, or omit details
7. Include ALL key details, moments, and information from the source - do not leave anything out
8. Tone: Empathetic, reflective, human

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else."""}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        
        rewritten = response.choices[0].message.content.strip()
        new_word_count = len(rewritten.split())
        print(f"      Rewritten: {source_word_count} → {new_word_count} words")
        return rewritten
        
    except Exception as e:
        print(f"      OpenAI rewrite failed: {e}")
        return None

def generate_image_prompt(source_content, rewritten_content):
    """Generate an image prompt for Nano Banana Pro based on the content"""
    
    prompt_template = f"""Create a cinematic, emotionally resonant image for this story:

STORY SUMMARY: {source_content[:300]}...

IMAGE REQUIREMENTS:
- Photorealistic style with warm natural lighting
- Intimate human moment, documentary photography aesthetic
- Emotional and contemplative mood
- Soft bokeh background with depth
- Warm color palette with natural skin tones
- Cinematic composition

Create an image that captures the emotional essence of this moment."""

    return prompt_template

def update_output_row(service, row, post_data, rewritten_content, image_prompt):
    """Update a specific row in the output sheet"""
    values = [[
        post_data.get('SourceID', ''),
        rewritten_content,
        image_prompt,
        'Viral Rewritten',
        '',  # PostTime
        'NO',  # Published
        '',  # PublishedAt
        '',  # FacebookPostID
        str(post_data.get('row', ''))  # SourceRow
    ]]
    
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!A{row}:I{row}',
        valueInputOption='RAW',
        body={'values': values}
    ).execute()

def main():
    print("="*70)
    print("🔄 RE-PROCESSING FACEBOOK POSTS (Rows 11-25)")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*70)
    
    try:
        service = get_service()
        
        # Read source posts (rows 11-25)
        print("\n📖 Reading source posts (rows 11-25)...")
        source_posts = read_source_rows(service, 11, 25)
        print(f"   Found {len(source_posts)} posts")
        
        if not source_posts:
            print("   No posts found to process!")
            return
        
        # Check current output state
        print("\n📖 Checking output sheet (rows 17-32)...")
        current_output = read_output_rows(service, 17, 32)
        print(f"   Found {len(current_output)} existing rows")
        
        # Process each post
        print("\n✍️  Rewriting posts with GPT-4o...")
        print("-"*70)
        
        for i, post in enumerate(source_posts):
            output_row = 17 + i  # Row 17-32 in output sheet
            post_id = 10 + i     # IDs 10-24
            
            print(f"\n📝 Post #{post_id} (Source row {post['row']}) → Output row {output_row}")
            print(f"   Title: {post['PostTitle'][:50] if post['PostTitle'] else '(no title)'}...")
            print(f"   Source words: {len(post['PostContent'].split())}")
            
            # Rewrite content
            rewritten = rewrite_with_openai(post['PostContent'], post['PostTitle'])
            
            if not rewritten:
                print(f"   ❌ Failed to rewrite - skipping")
                continue
            
            # Generate image prompt
            image_prompt = generate_image_prompt(post['PostContent'], rewritten)
            
            # Update post data with proper ID
            post['SourceID'] = str(post_id)
            
            # Update output sheet
            update_output_row(service, output_row, post, rewritten, image_prompt)
            print(f"   ✅ Updated output row {output_row}")
        
        print("\n" + "="*70)
        print("✅ RE-PROCESSING COMPLETE")
        print("="*70)
        print(f"\nProcessed {len(source_posts)} posts:")
        for i, post in enumerate(source_posts):
            print(f"   Post ID {10+i}: Source row {post['row']} → Output row {17+i}")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        raise

if __name__ == '__main__':
    main()
