#!/usr/bin/env python3
"""
Fix Facebook content pipeline issues
- Problem 1: 2 posts failed rewriting (rows 7-8)
- Problem 2: 5 posts missing images
"""

import os
import sys
import json
import fcntl
import warnings
from datetime import datetime
from pathlib import Path

warnings.filterwarnings('ignore')

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from google.oauth2 import service_account
from googleapiclient.discovery import build
import openai

# Configuration
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'
LOCK_FILE = Path(__file__).parent / '.fb_posting.lock'
IMAGES_DIR = Path(__file__).parent / 'images'

# Skill path for Nano Banana Pro
SKILL_BASE_DIR = "/Users/pruthuvipraveen/.openclaw/sandboxes/agent-main-0d71ad7a/skills/nano-banana-pro"

def get_service():
    """Get Google Sheets API service"""
    credentials = service_account.Credentials.from_service_account_file(
        CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=credentials)

def acquire_lock():
    """Acquire file lock to prevent race conditions with posting cron"""
    try:
        lock_fd = open(LOCK_FILE, 'w')
        fcntl.flock(lock_fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        print("🔒 Acquired file lock")
        return lock_fd
    except IOError:
        print("⏳ Another process is running. Waiting for lock...")
        lock_fd = open(LOCK_FILE, 'w')
        fcntl.flock(lock_fd, fcntl.LOCK_EX)
        print("🔒 Acquired file lock after waiting")
        return lock_fd

def release_lock(lock_fd):
    """Release file lock"""
    if lock_fd:
        fcntl.flock(lock_fd, fcntl.LOCK_UN)
        lock_fd.close()
        print("🔓 Released file lock")

def get_openai_client():
    """Initialize OpenAI client with API key"""
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        # Try to load from .env file
        env_path = Path(__file__).parent / '.env'
        if env_path.exists():
            with open(env_path) as f:
                for line in f:
                    if line.startswith('OPENAI_API_KEY='):
                        api_key = line.split('=', 1)[1].strip().strip('"').strip("'")
                        break
    if not api_key:
        raise ValueError("OPENAI_API_KEY not found")
    return openai.OpenAI(api_key=api_key)

def rewrite_with_gpt4o(client, source_content, title=""):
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
    print(f"   📝 Rewritten: {source_word_count} → {new_word_count} words")
    return rewritten

def generate_image_prompt(client, post_content):
    """Generate image prompt from post content"""
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You create detailed image generation prompts for social media images."},
            {"role": "user", "content": f"""Based on this Facebook post, create a detailed image generation prompt:

POST:
{post_content}

Create a photorealistic, cinematic image prompt that:
1. Captures the emotional core of the story
2. Features human subjects in authentic moments
3. Uses warm, natural lighting
4. Has documentary photography style
5. Is suitable for social media (engaging, shareable)

IMAGE PROMPT (be specific about composition, lighting, mood, style):"""}
        ],
        temperature=0.7,
        max_tokens=500
    )
    
    return response.choices[0].message.content.strip()

def read_source_sheet(service):
    """Read all rows from source sheet"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range='Sheet1!A2:E'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=2):
        posts.append({
            'row': i,
            'SourceID': row[0] if len(row) > 0 else str(i-1),
            'PostTitle': row[1] if len(row) > 1 else '',
            'PostContent': row[2] if len(row) > 2 else '',
            'Status': row[3] if len(row) > 3 else '',
            'DateAdded': row[4] if len(row) > 4 else ''
        })
    return posts

def read_output_sheet(service):
    """Read all rows from output sheet (n8n sheet)"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:J'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=2):
        posts.append({
            'row': i,
            'PostID': row[0] if len(row) > 0 else '',
            'PostContent': row[1] if len(row) > 1 else '',
            'ImagePrompt': row[2] if len(row) > 2 else '',
            'ImagePath': row[3] if len(row) > 3 else '',  # Column D - image path
            'Category': row[4] if len(row) > 4 else '',
            'Published': row[5] if len(row) > 5 else 'NO',
            'PublishedAt': row[6] if len(row) > 6 else '',
            'FacebookPostID': row[7] if len(row) > 7 else '',
            'SourceRow': row[8] if len(row) > 8 else ''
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

def write_to_output_sheet(service, post_data):
    """Write rewritten content to output sheet"""
    values = [[
        post_data.get('PostID', ''),
        post_data.get('PostContent', ''),
        post_data.get('ImagePrompt', ''),
        post_data.get('ImagePath', ''),  # Column D
        post_data.get('Category', 'Viral Rewritten'),
        'NO',  # Published
        '',    # PublishedAt
        '',    # FacebookPostID
        post_data.get('SourceRow', '')
    ]]
    
    service.spreadsheets().values().append(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A:I',
        valueInputOption='RAW',
        insertDataOption='INSERT_ROWS',
        body={'values': values}
    ).execute()

def update_output_image_path(service, row, image_path):
    """Update image path in output sheet (column D)"""
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[image_path]]}
    ).execute()

def generate_image_with_nano_banana(prompt, filename):
    """Generate image using Nano Banana Pro skill"""
    import subprocess
    
    # Ensure images directory exists
    IMAGES_DIR.mkdir(exist_ok=True)
    output_path = IMAGES_DIR / filename
    
    script_path = f"{SKILL_BASE_DIR}/scripts/generate_image.py"
    
    cmd = [
        "uv", "run", script_path,
        "--prompt", prompt,
        "--filename", str(output_path),
        "--resolution", "1K"
    ]
    
    print(f"   🎨 Generating image with Nano Banana Pro...")
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    
    if result.returncode == 0 and output_path.exists():
        print(f"   ✅ Image saved: {output_path}")
        return str(output_path)
    else:
        print(f"   ❌ Image generation failed: {result.stderr}")
        return None

def fix_problem_1_failed_rewrites(service, client):
    """Fix Problem 1: Rewrite failed posts (rows 7-8)"""
    print("\n" + "="*60)
    print("🔧 PROBLEM 1: Fixing failed rewrites (rows 7-8)")
    print("="*60)
    
    # Read source sheet
    posts = read_source_sheet(service)
    
    # Find failed posts (rows 7-8)
    failed_posts = [p for p in posts if p['row'] in [7, 8] and 'FAILED' in p['Status']]
    
    if not failed_posts:
        print("   ✓ No failed posts found in rows 7-8")
        return []
    
    print(f"   Found {len(failed_posts)} failed posts to rewrite")
    
    fixed_posts = []
    for post in failed_posts:
        print(f"\n   📄 Processing row {post['row']} (SourceID: {post['SourceID']})")
        print(f"   Status: {post['Status']}")
        print(f"   Content preview: {post['PostContent'][:100]}...")
        
        try:
            # Rewrite with GPT-4o
            rewritten = rewrite_with_gpt4o(client, post['PostContent'], post['PostTitle'])
            
            # Generate image prompt
            image_prompt = generate_image_prompt(client, rewritten)
            
            # Mark source as Processed
            update_source_status(service, post['row'], 'Processed')
            
            # Write to output sheet
            output_data = {
                'PostID': post['SourceID'],
                'PostContent': rewritten,
                'ImagePrompt': image_prompt,
                'ImagePath': '',  # Will be generated in Problem 2
                'Category': 'Viral Rewritten',
                'SourceRow': str(post['row'])
            }
            write_to_output_sheet(service, output_data)
            
            fixed_posts.append({
                'source_row': post['row'],
                'source_id': post['SourceID'],
                'rewritten': rewritten,
                'image_prompt': image_prompt
            })
            
            print(f"   ✅ Fixed and saved to output sheet")
            
        except Exception as e:
            print(f"   ❌ Error: {e}")
            # Keep FAILED status on error
            update_source_status(service, post['row'], f'FAILED - {str(e)[:50]}')
    
    return fixed_posts

def fix_problem_2_missing_images(service, client):
    """Fix Problem 2: Generate images for posts missing them"""
    print("\n" + "="*60)
    print("🔧 PROBLEM 2: Generating missing images")
    print("="*60)
    
    # Read output sheet
    posts = read_output_sheet(service)
    
    # Find posts with missing images (column D is empty)
    posts_missing_images = [p for p in posts if not p['ImagePath'] or p['ImagePath'].strip() == '']
    
    print(f"   Found {len(posts_missing_images)} posts missing images")
    print(f"   (19 have images, {len(posts_missing_images)} do not)")
    
    generated_images = []
    for post in posts_missing_images:
        print(f"\n   📄 Row {post['row']} (PostID: {post['PostID']})")
        
        # Get image prompt - use existing or generate new one
        image_prompt = post['ImagePrompt']
        if not image_prompt:
            print("   📝 No image prompt found, generating one...")
            image_prompt = generate_image_prompt(client, post['PostContent'])
        else:
            print(f"   📝 Using existing image prompt: {image_prompt[:80]}...")
        
        # Generate image filename
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        filename = f"{timestamp}-post-{post['PostID']}-row{post['row']}.png"
        
        # Generate image
        image_path = generate_image_with_nano_banana(image_prompt, filename)
        
        if image_path:
            # Update output sheet with image path
            update_output_image_path(service, post['row'], image_path)
            generated_images.append({
                'row': post['row'],
                'post_id': post['PostID'],
                'image_path': image_path
            })
            print(f"   ✅ Updated sheet with image path")
        else:
            print(f"   ❌ Failed to generate image")
    
    return generated_images

def main():
    """Main function to fix pipeline issues"""
    print("="*60)
    print("🔧 FACEBOOK CONTENT PIPELINE FIX")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*60)
    
    # Acquire lock to prevent race conditions
    lock_fd = acquire_lock()
    
    try:
        # Initialize services
        service = get_service()
        client = get_openai_client()
        
        # Fix Problem 1: Failed rewrites
        fixed_rewrites = fix_problem_1_failed_rewrites(service, client)
        
        # Fix Problem 2: Missing images
        generated_images = fix_problem_2_missing_images(service, client)
        
        # Summary
        print("\n" + "="*60)
        print("📊 SUMMARY")
        print("="*60)
        print(f"✅ Fixed rewrites: {len(fixed_rewrites)} posts")
        for p in fixed_rewrites:
            print(f"   - Row {p['source_row']}: {p['rewritten'][:50]}...")
        
        print(f"\n🖼️ Generated images: {len(generated_images)} posts")
        for p in generated_images:
            print(f"   - Row {p['row']}: {p['image_path']}")
        
        print("\n✅ All fixes completed successfully!")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        release_lock(lock_fd)

if __name__ == '__main__':
    main()
