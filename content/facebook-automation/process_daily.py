#!/usr/bin/env python3
"""
Daily Content Processing Workflow
Reads from 'The Triple Thread - Content Queue' (source)
Rewrites using GPT-4o
Generates images using Nano Banana Pro
Saves to 'The Triple Thread - Ready to Post'
"""

import os
import sys
import json
import subprocess
import warnings
import argparse
from datetime import datetime
from pathlib import Path

warnings.filterwarnings('ignore', category=Warning)

warnings.filterwarnings('ignore')

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).parent))
from google_sheets_integration import get_service, YAL_MANUAL_SHEET, YAL_N8N_SHEET, write_rewritten_content
from google.oauth2 import service_account
from googleapiclient.discovery import build

# Discord webhook for notifications
DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1468974832061382719/MfKLhuWIm9DX19won6wDj5nqayqVUz52ntucDJgFNcjWI5invePHXsvwLRffEzX5E1Lt"

# Default batch size for continuous processing
DEFAULT_BATCH_LIMIT = None  # None = process all

def notify_discord(message):
    """Send notification to Discord"""
    import requests
    try:
        requests.post(DISCORD_WEBHOOK, json={"content": message}, timeout=10)
    except:
        pass

def read_source_posts(service):
    """Read unprocessed posts from source sheet"""
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range='Sheet1!A2:E'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=2):
        # Check if row has content and status is Ready or empty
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

def cleanup_processed_rows(service):
    """Delete processed rows from source sheet to keep it clean"""
    try:
        # Read all rows
        result = service.spreadsheets().values().get(
            spreadsheetId=YAL_MANUAL_SHEET,
            range='Sheet1!A2:D'
        ).execute()
        
        rows = result.get('values', [])
        if not rows:
            return 0
        
        # Find processed rows (status = "Processed" or "FAILED")
        rows_to_delete = []
        for i, row in enumerate(rows, start=2):  # start=2 because row 1 is header
            status = row[3] if len(row) > 3 else ''
            if status in ['Processed', 'FAILED - Rewrite Error']:
                rows_to_delete.append(i)
        
        if not rows_to_delete:
            print("   No processed rows to clean up")
            return 0
        
        # Delete rows in reverse order (so row numbers don't shift)
        rows_to_delete.reverse()
        
        for row_num in rows_to_delete:
            service.spreadsheets().batchUpdate(
                spreadsheetId=YAL_MANUAL_SHEET,
                body={
                    'requests': [{
                        'deleteDimension': {
                            'range': {
                                'sheetId': 0,  # Sheet1
                                'dimension': 'ROWS',
                                'startIndex': row_num - 1,  # 0-indexed
                                'endIndex': row_num
                            }
                        }
                    }]
                }
            ).execute()
        
        print(f"   🧹 Cleaned up {len(rows_to_delete)} processed rows from Content Queue")
        return len(rows_to_delete)
        
    except Exception as e:
        print(f"   ⚠️ Cleanup error (non-critical): {e}")
        return 0

def rewrite_content_with_agent(source_content, title=""):
    """
    This function calls the agent to rewrite content
    Since we can't directly call the model, we'll create a prompt file
    and the agent will process it
    """
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    # Count words in source
    source_word_count = len(source_content.split())
    
    # Create prompt for rewriting
    prompt = f"""Rewrite this viral Facebook post into an emotionally engaging story format:

SOURCE CONTENT:
{source_content}

TITLE: {title}
SOURCE WORD COUNT: {source_word_count}

REQUIREMENTS:
1. Start with a VARIED, strong hook. Choose ONE of these styles (never use the same repeatedly):
   - "Some moments stop you in your tracks..." (use sparingly - max 1 per 10 posts)
   - Start with a specific time/place: "It was 3:47 AM when..." / "The fluorescent lights hummed..."
   - Start with action: "I pressed my forehead against..." / "My hands shook as I..."
   - Start with a realization: "I never understood grief until..." / "The truth hit me like..."
   - Start with dialogue: ""You're not going to believe this," she whispered..."
   - Start with a sensory detail: "The smell of antiseptic..." / "The silence was deafening..."
2. Tell a personal, emotional narrative
3. Include specific sensory details
4. Build to an emotional revelation
5. End with a thought-provoking question
6. PRESERVE THE ORIGINAL WORD COUNT - aim for similar length to source ({source_word_count} words), do NOT condense or shorten
7. Include all key details and moments from the source content - do not omit important information
8. **PRESERVE CORE PLOT & OUTCOME:**
   - Keep the main plot points and narrative arc intact
   - The ending/outcome must remain the same as the source
   - Slight changes to details, descriptions, and phrasing are allowed
   - Do NOT add major new plot points or remove key events
   - Do NOT change how the story resolves
9. Tone: Empathetic, reflective, human

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else.
"""
    
    # Save prompt for external processing
    prompt_file = Path(__file__).parent / f"prompts/prompt_{timestamp}.txt"
    prompt_file.parent.mkdir(exist_ok=True)
    prompt_file.write_text(prompt)
    
    return prompt_file

def generate_image_prompt(rewritten_content):
    """Generate a compelling image prompt from rewritten content using AI"""
    try:
        import openai
        
        api_key = os.environ.get('OPENAI_API_KEY')
        if not api_key:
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
            # Fallback to simple extraction
            return f"A cinematic, emotionally resonant scene: {rewritten_content[:200]}... Photorealistic, warm natural lighting, intimate human moment, documentary photography style."
        
        client = openai.OpenAI(api_key=api_key)
        
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You create concise, vivid image prompts for AI image generation."},
                {"role": "user", "content": f"""Create a SINGLE, vivid image prompt for this Facebook story. 

The image should capture ONE key emotional moment from the story - focus on a human interaction, facial expression, or symbolic object mentioned.

STORY:
{rewritten_content[:800]}

IMAGE PROMPT REQUIREMENTS:
- Describe ONE specific moment/scene (not a montage)
- Include: subject description, setting, lighting, mood, style
- Focus on emotional resonance over literal accuracy
- Use photorealistic, documentary, or cinematic style
- Keep to 2-3 sentences maximum

FORMAT: Just the prompt text, nothing else."""}
            ],
            temperature=0.7,
            max_tokens=300
        )
        
        prompt = response.choices[0].message.content.strip()
        # Add style modifiers
        prompt += ", photorealistic, warm natural lighting, emotionally resonant, documentary photography style"
        return prompt
        
    except Exception as e:
        # Fallback
        return f"A cinematic, emotionally resonant scene: {rewritten_content[:200]}... Photorealistic, warm natural lighting, intimate human moment, documentary photography style."

def generate_image(prompt, filename):
    """Generate image using OpenClaw Nano Banana Pro skill"""
    try:
        import subprocess
        from pathlib import Path
        from datetime import datetime
        
        images_dir = Path(__file__).parent / "images"
        images_dir.mkdir(exist_ok=True)
        
        # Add timestamp to filename for uniqueness
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        output_filename = f"{timestamp}-{filename}.png"
        output_path = images_dir / output_filename
        
        # Use OpenClaw Nano Banana Pro skill
        skill_script = Path.home() / ".openclaw" / "skills" / "nano-banana-pro" / "scripts" / "generate_image.py"
        
        if not skill_script.exists():
            # Fallback to brew-installed location
            skill_script = Path("/opt/homebrew/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py")
        
        if not skill_script.exists():
            print("   ⚠️ Nano Banana Pro skill not found. Install with: openclaw skill install nano-banana-pro")
            return None
        
        # Run the skill
        result = subprocess.run(
            ['uv', 'run', str(skill_script),
             '--prompt', prompt,
             '--filename', str(output_path),
             '--resolution', '1K'],
            capture_output=True,
            text=True,
            timeout=180
        )
        
        if result.returncode != 0:
            print(f"   ⚠️ Image generation failed: {result.stderr}")
            return None
        
        if output_path.exists():
            print(f"   ✅ Image generated: {output_path}")
            return str(output_path)
        else:
            print("   ⚠️ Image file not created")
            return None
        
    except subprocess.TimeoutExpired:
        print("   ⚠️ Image generation timed out")
        return None
    except Exception as e:
        print(f"   ⚠️ Image generation error: {e}")
        return None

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
                {"role": "system", "content": "You are an expert storyteller who rewrites viral content into emotionally engaging Facebook posts. You write like a real person telling a story to a friend - raw, specific, and human."},
                {"role": "user", "content": f"""Rewrite this viral Facebook post using the VIRAL STORYTELLING FRAMEWORK (10M+ view style):

SOURCE CONTENT:
{source_content}

TITLE: {title}
SOURCE WORD COUNT: {source_word_count}

STRUCTURE (Follow exactly):

1. THE MISDIRECTION HOOK (1-2 sentences):
   - Start with high stakes or confusing situation that gets immediately clarified
   - Use specific sensory details (what you're wearing, where you're driving, what you see)
   - Create cognitive dissonance: formal/official language → mundane reality
   - Example: "Distributing unauthorized materials" → it was pepperoni

2. THE CONFRONTATION (3-4 paragraphs):
   - First-person POV of a working-class or relatable narrator
   - Set scene with specific details: clothing, location, smells, sounds
   - Include dialogue - let characters reveal the story through conversation
   - Show the authority figure's bureaucratic language vs. emotional reality
   - Include one hyper-specific detail that makes it real (exact dollar amount, brand name, specific food item)

3. THE REVELATION (2-3 paragraphs):
   - The "twist" comes from a child's simple explanation or unexpected source
   - Include an ironic visual element (poster, sign, contradiction in the room)
   - Let the emotional core hit through dialogue, not narration
   - Use short sentences when tension is high

4. THE RESOLUTION (1-2 paragraphs):
   - Specific action taken (exact amount paid, specific item bought)
   - Validate the "rule-breaker" 
   - End with a memorable, slightly rebellious line that summarizes the theme WITHOUT saying "the lesson is..."
   - Avoid: "In conclusion", "Ultimately", "The moral of the story"

VOICE & STYLE RULES:
- Write like you're telling this to a buddy at a bar
- Use contractions, fragments, conversational rhythm
- Include class/work details (what the narrator does, financial pressures)
- NO headers, bullet points, or numbered lists
- NO corporate speak: "additionally", "furthermore", "moreover", "ultimately"
- Tone: Righteous but not preachy. Funny but with heart. Specific, not generic.
- PRESERVE CORE PLOT & OUTCOME - same ending, same key events
- Similar word count to source ({source_word_count} words) - don't condense

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else. No introductions, no explanations."""}
            ],
            temperature=0.8,
            max_tokens=2500
        )
        
        rewritten = response.choices[0].message.content.strip()
        new_word_count = len(rewritten.split())
        print(f"   📝 Rewritten (GPT-4o): {source_word_count} → {new_word_count} words")
        return rewritten
        
    except Exception as e:
        print(f"   ⚠️ OpenAI rewrite failed: {e}")
        return None

def rewrite_with_ollama(source_content, title="", model="qwen:8b"):
    """Rewrite content using local Ollama model as fallback"""
    try:
        import requests
        
        source_word_count = len(source_content.split())
        
        prompt = f"""You are an expert storyteller. Rewrite this viral Facebook post using the VIRAL STORYTELLING FRAMEWORK (10M+ view style) while preserving all details, length, and the EXACT plot.

SOURCE CONTENT:
{source_content}

TITLE: {title}
SOURCE WORD COUNT: {source_word_count}

STRUCTURE (Follow exactly):

1. THE MISDIRECTION HOOK (1-2 sentences):
   - Start with high stakes or confusing situation that gets immediately clarified
   - Use specific sensory details (what you're wearing, where you're driving, what you see)
   - Create cognitive dissonance: formal/official language → mundane reality

2. THE CONFRONTATION (3-4 paragraphs):
   - First-person POV of a working-class or relatable narrator
   - Set scene with specific details: clothing, location, smells, sounds
   - Include dialogue - let characters reveal the story through conversation
   - Show the authority figure's bureaucratic language vs. emotional reality
   - Include one hyper-specific detail that makes it real (exact dollar amount, brand name, specific food item)

3. THE REVELATION (2-3 paragraphs):
   - The "twist" comes from a child's simple explanation or unexpected source
   - Include an ironic visual element (poster, sign, contradiction in the room)
   - Let the emotional core hit through dialogue, not narration

4. THE RESOLUTION (1-2 paragraphs):
   - Specific action taken (exact amount paid, specific item bought)
   - Validate the "rule-breaker" 
   - End with a memorable, slightly rebellious line that summarizes the theme WITHOUT saying "the lesson is..."
   - Avoid: "In conclusion", "Ultimately", "The moral of the story"

VOICE & STYLE RULES:
- Write like you're telling this to a buddy at a bar
- Use contractions, fragments, conversational rhythm
- Include class/work details (what the narrator does, financial pressures)
- NO headers, bullet points, or numbered lists
- NO corporate speak: "additionally", "furthermore", "moreover", "ultimately"
- Tone: Righteous but not preachy. Funny but with heart. Specific, not generic.
- PRESERVE CORE PLOT & OUTCOME - same ending, same key events
- Similar word count to source ({source_word_count} words) - don't condense

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else. No introductions, no explanations."""

        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.7,
                    "num_predict": 2000
                }
            },
            timeout=120
        )
        
        if response.status_code == 200:
            rewritten = response.json().get('response', '').strip()
            # Remove any thinking tags if present
            rewritten = rewritten.replace('<think>', '').replace('</think>', '').strip()
            new_word_count = len(rewritten.split())
            print(f"   📝 Rewritten ({model}): {source_word_count} → {new_word_count} words")
            return rewritten
        else:
            print(f"   ⚠️ Ollama {model} failed: HTTP {response.status_code}")
            return None
            
    except Exception as e:
        print(f"   ⚠️ Ollama {model} failed: {e}")
        return None

def rewrite_with_gateway(source_content, title=""):
    """Rewrite content using OpenClaw gateway if available"""
    try:
        import urllib.request
        import urllib.error
        import os
        
        source_word_count = len(source_content.split())
        
        prompt = f"""Rewrite this viral Facebook post using the VIRAL STORYTELLING FRAMEWORK (10M+ view style):

SOURCE CONTENT:
{source_content}

TITLE: {title}
SOURCE WORD COUNT: {source_word_count}

STRUCTURE (Follow exactly):

1. THE MISDIRECTION HOOK (1-2 sentences):
   - Start with high stakes or confusing situation that gets immediately clarified
   - Use specific sensory details (what you're wearing, where you're driving, what you see)
   - Create cognitive dissonance: formal/official language → mundane reality

2. THE CONFRONTATION (3-4 paragraphs):
   - First-person POV of a working-class or relatable narrator
   - Set scene with specific details: clothing, location, smells, sounds
   - Include dialogue - let characters reveal the story through conversation
   - Show the authority figure's bureaucratic language vs. emotional reality
   - Include one hyper-specific detail that makes it real (exact dollar amount, brand name, specific food item)

3. THE REVELATION (2-3 paragraphs):
   - The "twist" comes from a child's simple explanation or unexpected source
   - Include an ironic visual element (poster, sign, contradiction in the room)
   - Let the emotional core hit through dialogue, not narration

4. THE RESOLUTION (1-2 paragraphs):
   - Specific action taken (exact amount paid, specific item bought)
   - Validate the "rule-breaker" 
   - End with a memorable, slightly rebellious line that summarizes the theme WITHOUT saying "the lesson is..."
   - Avoid: "In conclusion", "Ultimately", "The moral of the story"

VOICE & STYLE RULES:
- Write like you're telling this to a buddy at a bar
- Use contractions, fragments, conversational rhythm
- Include class/work details (what the narrator does, financial pressures)
- NO headers, bullet points, or numbered lists
- NO corporate speak: "additionally", "furthermore", "moreover", "ultimately"
- Tone: Righteous but not preachy. Funny but with heart. Specific, not generic.
- PRESERVE CORE PLOT & OUTCOME - same ending, same key events
- Similar word count to source ({source_word_count} words) - don't condense

OUTPUT FORMAT:
Return ONLY the rewritten post text, nothing else."""

        # Try to use OpenClaw gateway
        gateway_url = os.environ.get('GATEWAY_URL', 'http://127.0.0.1:17099')
        
        print(f"   🔄 Trying OpenClaw gateway...")
        
        req = urllib.request.Request(
            f"{gateway_url}/api/agent/complete",
            data=json.dumps({
                "model": "kimi-coding/k2p5",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.7
            }).encode(),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        
        with urllib.request.urlopen(req, timeout=60) as response:
            data = json.loads(response.read().decode())
            rewritten = data.get('content', '').strip()
            if rewritten:
                new_word_count = len(rewritten.split())
                print(f"   📝 Rewritten (OpenClaw): {source_word_count} → {new_word_count} words")
                return rewritten
        
        return None
        
    except Exception as e:
        print(f"   ⚠️ OpenClaw gateway failed: {e}")
        return None

def rewrite_content(source_content, title=""):
    """Rewrite content with fallback chain:
    1. Try OpenClaw gateway (uses built-in model access)
    2. Try OpenAI GPT-4o (if API key available)
    3. Try local Ollama qwen:8b
    4. Try local Ollama gemma:4b
    5. Fail (don't use original - copyright risk)
    """
    source_word_count = len(source_content.split())
    
    # Try OpenClaw gateway first (no API key needed)
    print(f"   🔄 Trying OpenClaw gateway...")
    result = rewrite_with_gateway(source_content, title)
    if result:
        return result
    
    # Try OpenAI second
    print(f"   🔄 Trying OpenAI GPT-4o...")
    result = rewrite_with_openai(source_content, title)
    if result:
        return result
    
    # Fallback to local Qwen
    print(f"   🔄 Trying local Qwen 3 8B...")
    result = rewrite_with_ollama(source_content, title, model="qwen:8b")
    if result:
        return result
    
    # Fallback to local Gemma
    print(f"   🔄 Trying local Gemma 3 4B...")
    result = rewrite_with_ollama(source_content, title, model="gemma:4b")
    if result:
        return result
    
    # All failed - raise error (don't use original content)
    raise RuntimeError(
        f"All rewrite attempts failed (OpenClaw + OpenAI + Ollama models). "
        f"Cannot proceed - using original content would risk copyright issues. "
        f"Please check your setup."
    )

def process_single_post(service, post_data, skip_images=False):
    """Process one post through the pipeline"""
    print(f"\n📝 Processing Post #{post_data['SourceID']}...")
    
    # Mark as processing
    update_source_status(service, post_data['row'], 'PROCESSING')
    
    # Step 1: Rewrite content using LLM
    source = post_data['PostContent']
    title = post_data['PostTitle']
    source_word_count = len(source.split())
    
    # Rewrite with fallback chain (never use original - copyright risk)
    try:
        rewritten = rewrite_content(source, title)
    except RuntimeError as e:
        print(f"   ❌ {e}")
        # Mark as failed and re-raise
        update_source_status(service, post_data['row'], 'FAILED - Rewrite Error')
        raise
    
    # Generate image prompt based on rewritten content for better visual match
    image_prompt = generate_image_prompt(rewritten)
    
    # Step 2: Generate image (if not skipped)
    image_path = None
    if not skip_images:
        print("   🎨 Generating image...")
        image_path = generate_image(image_prompt, post_data['SourceID'])
        if image_path:
            print(f"   ✅ Image saved: {image_path}")
        else:
            print("   ⚠️ Image generation failed, will retry later")
    
    # Step 3: Save to output sheet
    output_data = {
        'PostID': post_data['SourceID'],
        'PostContent': rewritten,
        'ImagePrompt': image_prompt,
        'ImagePath': image_path or '',
        'Category': 'Viral Rewritten',
        'SourceRow': str(post_data['row'])
    }
    
    write_rewritten_content(service, output_data, YAL_N8N_SHEET)
    
    # Step 4: Delete the row from source sheet immediately (content is now in ready-to-post)
    try:
        service.spreadsheets().batchUpdate(
            spreadsheetId=YAL_MANUAL_SHEET,
            body={
                'requests': [{
                    'deleteDimension': {
                        'range': {
                            'sheetId': 0,  # Sheet1
                            'dimension': 'ROWS',
                            'startIndex': post_data['row'] - 1,  # 0-indexed
                            'endIndex': post_data['row']
                        }
                    }
                }]
            }
        ).execute()
        print(f"   🗑️ Deleted row {post_data['row']} from Content Queue")
    except Exception as e:
        print(f"   ⚠️ Could not delete row {post_data['row']}: {e}")
        # Fallback: mark as processed
        update_source_status(service, post_data['row'], 'Processed')
    
    print(f"   ✅ Saved to output sheet (Text-only mode - no image)")
    
    return {
        'success': True,
        'source_id': post_data['SourceID'],
        'image_generated': image_path is not None
    }

def main():
    """Main daily processing workflow"""
    # Parse arguments
    parser = argparse.ArgumentParser(description='Process content from Content Queue')
    parser.add_argument('--batch-limit', type=int, default=None,
                        help='Maximum number of posts to process in this run (default: process all)')
    parser.add_argument('--skip-images', action='store_true',
                        help='Skip image generation (faster processing, text-only posts)')
    args = parser.parse_args()
    
    batch_limit = args.batch_limit
    skip_images = args.skip_images
    
    print("="*60)
    if batch_limit:
        print(f"📅 CONTENT PROCESSING WORKFLOW (Batch: max {batch_limit} posts)")
    else:
        print("📅 DAILY CONTENT PROCESSING WORKFLOW (Full run)")
    if skip_images:
        print("   ⚡ Text-only mode (images skipped)")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*60)
    
    try:
        service = get_service()
        
        # Read unprocessed posts
        posts = read_source_posts(service)
        print(f"\n📊 Found {len(posts)} unprocessed posts")
        
        if not posts:
            print("   Nothing to process. Exiting.")
            notify_discord("📅 Daily Processing: No new content to process")
            return
        
        # Apply batch limit if specified
        if batch_limit and len(posts) > batch_limit:
            print(f"   ⚡ Batch mode: Processing {batch_limit} of {len(posts)} posts")
            posts = posts[:batch_limit]
        
        # Process each post (rows deleted immediately after successful processing)
        results = []
        for post in posts:
            result = process_single_post(service, post, skip_images=skip_images)
            results.append(result)
        
        # Summary
        success_count = sum(1 for r in results if r['success'])
        
        if batch_limit:
            summary = f"""📅 Batch Processing Complete

✅ Processed: {success_count} posts (batch limit: {batch_limit})
🖼️ Images: SKIPPED (text-only mode to save costs)
🗑️ Rows deleted from Content Queue immediately after processing
📋 Ready for posting: Check 'The Triple Thread - Ready to Post'

⏰ Next batch in 2 hours (continuous processing)"""
        else:
            summary = f"""📅 Daily Processing Complete

✅ Processed: {success_count} posts
🖼️ Images: SKIPPED (text-only mode to save costs)
🗑️ Rows deleted from Content Queue immediately after processing
📋 Ready for posting: Check 'The Triple Thread - Ready to Post'

Next: Posts will be published every 15 minutes (rate limited)"""
        
        print(f"\n{summary}")
        notify_discord(summary)
        
    except Exception as e:
        error_msg = f"❌ Daily Processing Failed: {str(e)}"
        print(error_msg)
        notify_discord(error_msg)
        raise

if __name__ == '__main__':
    main()
