#!/usr/bin/env python3
"""Process all 21 posts from Content Queue"""

import os
import sys
import json
from pathlib import Path
from datetime import datetime

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_MANUAL_SHEET, YAL_N8N_SHEET, write_rewritten_content
import openai

# Load API key
api_key = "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"
client = openai.OpenAI(api_key=api_key)

def read_source_posts(service):
    """Read unprocessed posts from source sheet"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range='Sheet1!A2:E'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=2):
        status = row[3] if len(row) > 3 else ''
        if len(row) >= 3 and row[2] and row[2].strip():
            if status in ['', 'Ready', 'PENDING']:
                posts.append({
                    'row': i,
                    'SourceID': row[0] if len(row) > 0 else str(i-1),
                    'PostTitle': row[1] if len(row) > 1 else '',
                    'PostContent': row[2],
                    'Status': status or 'Ready'
                })
    return posts

def update_source_status(service, row, status):
    """Update status in source sheet"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_MANUAL_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[status]]}
    ).execute()

def rewrite_with_gpt4o(source_content, title=""):
    """Rewrite content using GPT-4o"""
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
    return rewritten, source_word_count, new_word_count

def process_all_posts():
    """Process all posts"""
    print("="*60)
    print("📅 PROCESSING ALL 21 POSTS")
    print("="*60)
    
    service = get_service()
    posts = read_source_posts(service)
    print(f"\n📊 Found {len(posts)} unprocessed posts")
    
    processed = 0
    failed = 0
    
    for post in posts:
        print(f"\n{'='*60}")
        print(f"📝 Processing Post #{post['SourceID']} (Row {post['row']})")
        print(f"{'='*60}")
        
        # Mark as processing
        update_source_status(service, post['row'], 'PROCESSING')
        
        try:
            # Rewrite content
            source = post['PostContent']
            title = post['PostTitle']
            
            print(f"   Source word count: {len(source.split())}")
            print(f"   Rewriting with GPT-4o...")
            
            rewritten, src_count, new_count = rewrite_with_gpt4o(source, title)
            
            print(f"   ✓ Rewritten: {src_count} → {new_count} words")
            
            # Generate image prompt
            image_prompt = f"A cinematic, emotionally resonant scene: {source[:200]}... Photorealistic, warm natural lighting, intimate human moment, documentary photography style."
            
            # Save to output sheet
            output_data = {
                'PostID': post['SourceID'],
                'PostContent': rewritten,
                'ImagePrompt': image_prompt,
                'ImagePath': '',
                'Category': 'Viral Rewritten',
                'SourceRow': str(post['row'])
            }
            
            write_rewritten_content(service, output_data, YAL_N8N_SHEET)
            print(f"   ✓ Saved to output sheet")
            
            # Mark source as processed
            update_source_status(service, post['row'], 'Processed')
            print(f"   ✓ Marked as Processed")
            
            processed += 1
            
        except Exception as e:
            print(f"   ❌ ERROR: {e}")
            update_source_status(service, post['row'], f'FAILED: {str(e)[:30]}')
            failed += 1
    
    print(f"\n{'='*60}")
    print("📊 SUMMARY")
    print(f"{'='*60}")
    print(f"   ✅ Processed: {processed}")
    print(f"   ❌ Failed: {failed}")
    print(f"   📋 Total: {processed + failed}")
    print(f"\n   All posts saved to 'The Triple Thread - Ready to Post'")

if __name__ == '__main__':
    process_all_posts()
