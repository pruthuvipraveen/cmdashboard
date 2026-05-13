#!/usr/bin/env python3
"""Get full content of reprocessed posts 1-5"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_N8N_SHEET

def get_reprocessed_posts():
    service = get_service()
    
    # Read output sheet
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:I'
    ).execute()
    
    rows = result.get('values', [])
    
    # Find posts 1-5
    reprocessed = []
    for i, row in enumerate(rows, start=2):
        if len(row) >= 2:
            post_id = row[0] if len(row) > 0 else 'N/A'
            if post_id in ['1', '2', '3', '4', '5']:
                content = row[1] if len(row) > 1 else ''
                # Get first sentence (the hook)
                first_sentence = content.split('.')[0] + '.' if content else 'N/A'
                reprocessed.append({
                    'row': i,
                    'post_id': post_id,
                    'hook': first_sentence,
                    'full_content': content
                })
    
    return reprocessed

if __name__ == '__main__':
    posts = get_reprocessed_posts()
    print("=" * 60)
    print("REPROCESSED POSTS #1-5 - VARIED HOOKS")
    print("=" * 60)
    print()
    
    for post in sorted(posts, key=lambda x: int(x['post_id'])):
        print(f"Post #{post['post_id']} (Row {post['row']}):")
        print(f"Hook: {post['hook']}")
        print()
        print("Full content preview (first 500 chars):")
        print(post['full_content'][:500] + "...")
        print("-" * 60)
        print()
