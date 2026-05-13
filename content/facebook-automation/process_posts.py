#!/usr/bin/env python3
"""
Full pipeline: Read from Manual Sheet → GPT Rewrite → Write to n8n Sheet
"""

import os
import sys

# Import our modules
from google_sheets_integration import get_service, read_manual_input, write_rewritten_content, update_status
from rewrite_content import rewrite_batch

# Configuration
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def process_posts(brand='yal', model='gpt-4o', dry_run=False):
    """
    Full pipeline: Read unprocessed posts, rewrite with GPT, write to n8n sheet
    
    Args:
        brand: 'yal', 'evolvarium', or 'growthopia'
        model: 'gpt-4o' or 'gpt-5.2'
        dry_run: If True, don't write to sheets (test mode)
    """
    print(f"🚀 Starting content pipeline")
    print(f"   Brand: {brand}")
    print(f"   Model: {model}")
    print(f"   Dry run: {dry_run}")
    print()
    
    # Step 1: Connect to Google Sheets
    print("📡 Connecting to Google Sheets...")
    service = get_service()
    
    # Step 2: Read unprocessed posts
    print("📖 Reading manual input sheet...")
    posts = read_manual_input(service, YAL_MANUAL_SHEET)
    
    # Filter to only 'Ready' posts (not already processed)
    unprocessed = [p for p in posts if p['Status'] not in ['Processed', 'FAILED']]
    
    print(f"   Found {len(posts)} total posts")
    print(f"   {len(unprocessed)} ready to process")
    print()
    
    if not unprocessed:
        print("✅ No posts to process. Exiting.")
        return
    
    # Step 3: Rewrite with GPT
    print("🤖 Rewriting with GPT...")
    rewritten = rewrite_batch(unprocessed, brand=brand, model=model)
    print()
    
    # Step 4: Write to n8n sheet
    if not dry_run:
        print("📝 Writing to n8n sheet...")
        success_count = 0
        
        for post in rewritten:
            if 'error' in post:
                print(f"   ⚠️  Skipping {post['SourceID']} (had error)")
                continue
            
            # Prepare data for n8n sheet
            post_data = {
                'PostID': post['SourceID'],
                'PostContent': post['PostContent'],
                'ImagePrompt': post['ImagePrompt'],
                'Category': post['Category'],
                'PostTime': '',
                'Published': 'NO',
                'PublishedAt': '',
                'FacebookPostID': '',
                'SourceRow': post['row']
            }
            
            # Write to n8n sheet
            n8n_row = write_rewritten_content(service, post_data, YAL_N8N_SHEET)
            
            # Mark as processed in manual sheet
            update_status(service, post['row'], 'Processed', YAL_MANUAL_SHEET)
            
            print(f"   ✓ Post {post['SourceID']} → n8n row {n8n_row}")
            success_count += 1
        
        print()
        print(f"✅ Complete! {success_count}/{len(rewritten)} posts processed")
    else:
        print("🧪 Dry run - not writing to sheets")
        print("\nPreview of rewritten content:")
        for post in rewritten[:2]:  # Show first 2
            if 'error' not in post:
                print(f"\n--- Post {post['SourceID']} ---")
                print(post['PostContent'][:200], "...")

if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Process Facebook posts with GPT rewriting')
    parser.add_argument('--brand', default='yal', choices=['yal', 'evolvarium', 'growthopia'],
                        help='Brand voice to use')
    parser.add_argument('--model', default='gpt-4o', choices=['gpt-4o', 'gpt-5.2', 'gpt-4'],
                        help='OpenAI model to use')
    parser.add_argument('--dry-run', action='store_true',
                        help='Test mode - don\'t write to sheets')
    
    args = parser.parse_args()
    
    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ Error: OPENAI_API_KEY not set")
        print("   Set it with: export OPENAI_API_KEY='your-key'")
        sys.exit(1)
    
    process_posts(brand=args.brand, model=args.model, dry_run=args.dry_run)
