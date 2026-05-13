#!/usr/bin/env python3
"""Fix column alignment in The Triple Thread - Ready to Post sheet"""

import warnings
warnings.filterwarnings('ignore')

from google.oauth2 import service_account
from googleapiclient.discovery import build
from pathlib import Path

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def get_service():
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=creds)

def fix_columns():
    service = get_service()
    
    # Read all data
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A1:I'
    ).execute()
    
    rows = result.get('values', [])
    if not rows:
        print("Sheet is empty")
        return
    
    headers = ['PostID', 'PostContent', 'ImagePrompt', 'ImagePath', 'Category', 'PostTime', 'Published', 'PublishedAt', 'FacebookPostID']
    
    print(f"Total rows to fix: {len(rows) - 1}")
    
    fixed_rows = []
    
    for i, row in enumerate(rows[1:], start=2):
        # Ensure row has at least 9 columns
        while len(row) < 9:
            row.append('')
        
        post_id = row[0]
        post_content = row[1]
        
        # Current messed up columns:
        # C (index 2) = ImagePrompt - actually has ImagePath
        # D (index 3) = ImagePath - actually has Category 
        # E (index 4) = Category - empty
        # F (index 5) = PostTime - actually has Published (NO/YES)
        # G (index 6) = Published - empty
        # H (index 7) = PublishedAt - empty
        # I (index 8) = FacebookPostID - actually has FacebookPostID (correct)
        
        # Extract values from wrong columns
        wrong_image_path = row[2] if len(row) > 2 else ''  # Currently in ImagePrompt column
        wrong_category = row[3] if len(row) > 3 else ''    # Currently in ImagePath column
        wrong_published = row[5] if len(row) > 5 else ''   # Currently in PostTime column
        facebook_id = row[8] if len(row) > 8 else ''       # Correctly in FacebookPostID
        
        # Fix the values
        # ImagePath should be the file path (currently in col C)
        image_path = wrong_image_path if '/images/' in wrong_image_path or wrong_image_path.startswith('/') else ''
        
        # ImagePrompt - generate from content
        image_prompt = f"A cinematic, emotionally resonant scene: {post_content[:200]}... Photorealistic, warm natural lighting, intimate human moment, documentary photography style." if post_content else ''
        
        # Category should be 'Viral Rewritten'
        category = 'Viral Rewritten'
        
        # Published should be YES/NO (currently in PostTime column)
        published = 'YES' if wrong_published.upper() == 'YES' or facebook_id else 'NO'
        
        # PostTime - leave empty (will be set when published)
        post_time = ''
        
        # PublishedAt - leave empty (will be set when published)
        published_at = ''
        
        # Create fixed row
        fixed_row = [
            post_id,           # A: PostID
            post_content,      # B: PostContent
            image_prompt,      # C: ImagePrompt (regenerated)
            image_path,        # D: ImagePath (moved from C)
            category,          # E: Category
            post_time,         # F: PostTime
            published,         # G: Published (moved from F)
            published_at,      # H: PublishedAt
            facebook_id        # I: FacebookPostID (already correct)
        ]
        
        fixed_rows.append(fixed_row)
        
        if i <= 5 or i == len(rows):
            print(f"Row {i}: ID={post_id}, Published={published}, HasImage={'Yes' if image_path else 'No'}")
    
    # Clear and rewrite
    print("\nClearing sheet...")
    service.spreadsheets().values().clear(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A1:I'
    ).execute()
    
    print("Writing headers...")
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A1:I1',
        valueInputOption='RAW',
        body={'values': [headers]}
    ).execute()
    
    print(f"Writing {len(fixed_rows)} fixed rows...")
    service.spreadsheets().values().update(
        spreadsheetId=YAL_N8N_SHEET,
        range=f'Sheet1!A2:I{len(fixed_rows) + 1}',
        valueInputOption='RAW',
        body={'values': fixed_rows}
    ).execute()
    
    # Summary
    unpublished = sum(1 for row in fixed_rows if row[6] != 'YES')
    published = len(fixed_rows) - unpublished
    with_images = sum(1 for row in fixed_rows if row[3])  # ImagePath
    
    print("\n" + "="*50)
    print("COLUMN FIX COMPLETE")
    print("="*50)
    print(f"Total posts: {len(fixed_rows)}")
    print(f"  - Unpublished: {unpublished}")
    print(f"  - Published: {published}")
    print(f"  - With images: {with_images}")

if __name__ == '__main__':
    fix_columns()
