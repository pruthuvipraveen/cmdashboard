#!/usr/bin/env python3
"""
Google Sheets integration for Facebook Content System
You and Lifestyle page
"""

import warnings
warnings.filterwarnings('ignore', category=Warning)

from google.oauth2 import service_account
from googleapiclient.discovery import build
import json
from datetime import datetime
from pathlib import Path

# Configuration
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'

# Sheet IDs for You and Lifestyle
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def get_service():
    """Get Google Sheets API service"""
    credentials = service_account.Credentials.from_service_account_file(
        CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=credentials)

def read_manual_input(service, sheet_id=YAL_MANUAL_SHEET):
    """Read unprocessed posts from manual input sheet
    Simplified structure: You only enter PostContent (Column C)
    Auto-generated: SourceID, Status, DateAdded
    """
    result = service.spreadsheets().values().get(
        spreadsheetId=sheet_id,
        range='Sheet1!A2:E',  # Skip header
        valueRenderOption='FORMATTED_VALUE'
    ).execute()
    
    rows = result.get('values', [])
    posts = []
    for i, row in enumerate(rows, start=2):
        # Check if row has content in PostContent column (C)
        if len(row) >= 3 and row[2] and row[2].strip():
            posts.append({
                'row': i,
                'SourceID': row[0] if len(row) > 0 else str(i-1),
                'PostTitle': row[1] if len(row) > 1 else '',
                'PostContent': row[2],
                'Status': row[3] if len(row) > 3 else 'Ready',
                'DateAdded': row[4] if len(row) > 4 else ''
            })
    return posts

def update_status(service, row, status, sheet_id=YAL_MANUAL_SHEET):
    """Update status in manual input sheet (Column D)"""
    service.spreadsheets().values().update(
        spreadsheetId=sheet_id,
        range=f'Sheet1!D{row}',
        valueInputOption='RAW',
        body={'values': [[status]]}
    ).execute()

def write_rewritten_content(service, post_data, sheet_id=YAL_N8N_SHEET):
    """Write rewritten content to n8n sheet with unique sequential PostID"""
    
    # Get all existing PostIDs to find the maximum
    result = service.spreadsheets().values().get(
        spreadsheetId=sheet_id,
        range='Sheet1!A2:A'
    ).execute()
    
    rows = result.get('values', [])
    max_post_id = 0
    for row in rows:
        if row and row[0]:
            try:
                post_id = int(row[0])
                if post_id > max_post_id:
                    max_post_id = post_id
            except ValueError:
                pass  # Skip non-numeric values (like header)
    
    # Generate next sequential PostID
    next_post_id = max_post_id + 1
    
    # Get image path - use absolute path for reliability
    image_path = post_data.get('ImagePath', '')
    if image_path and not image_path.startswith('/'):
        # Convert relative path to absolute
        image_path = str(Path(__file__).parent / image_path)
    
    # Prepare row data - Correct column mapping:
    # A: PostID, B: PostContent, C: ImagePrompt, D: ImagePath, E: Category
    values = [[
        next_post_id,  # Auto-generated unique sequential PostID
        post_data.get('PostContent', ''),
        post_data.get('ImagePrompt', ''),  # Column C: Image prompt text
        image_path,  # Column D: Actual image file path
        post_data.get('Category', ''),
        post_data.get('Published', 'NO'),
        post_data.get('PublishedAt', ''),
        post_data.get('FacebookPostID', ''),
        post_data.get('SourceRow', '')
    ]]
    
    service.spreadsheets().values().append(
        spreadsheetId=sheet_id,
        range='Sheet1!A:I',
        valueInputOption='RAW',
        insertDataOption='INSERT_ROWS',
        body={'values': values}
    ).execute()
    
    return next_post_id

def get_pending_posts(service, sheet_id=YAL_N8N_SHEET):
    """Get posts that haven't been published yet"""
    result = service.spreadsheets().values().get(
        spreadsheetId=sheet_id,
        range='Sheet1!A2:I'
    ).execute()
    
    rows = result.get('values', [])
    pending = []
    for i, row in enumerate(rows, start=2):
        if len(row) >= 6 and row[5] != 'YES':  # Published != YES
            pending.append({
                'row': i,
                'PostID': row[0],
                'PostContent': row[1] if len(row) > 1 else '',
                'ImagePrompt': row[2] if len(row) > 2 else '',
                'Category': row[3] if len(row) > 3 else '',
                'PostTime': row[4] if len(row) > 4 else '',
                'Published': row[5] if len(row) > 5 else 'NO'
            })
    return pending

def mark_published(service, row, facebook_post_id, sheet_id=YAL_N8N_SHEET):
    """Mark a post as published"""
    now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    values = [['YES', now, facebook_post_id]]
    
    service.spreadsheets().values().update(
        spreadsheetId=sheet_id,
        range=f'Sheet1!F{row}:H{row}',
        valueInputOption='RAW',
        body={'values': values}
    ).execute()

if __name__ == '__main__':
    service = get_service()
    
    # Test: Read manual input
    print("Reading manual input sheet...")
    posts = read_manual_input(service)
    print(f"Found {len(posts)} posts")
    for p in posts[:3]:
        title = p['PostTitle'] if p['PostTitle'] else '(no title)'
        print(f"  - ID {p['SourceID']}: {title[:40]}...")
    
    print("\n✓ Google Sheets integration ready")
    print("\nUSAGE:")
    print("  1. Paste post content in Column C (PostContent)")
    print("  2. Optional: Add title in Column B")
    print("  3. ID, Status, and Date auto-generate")
    print("  4. I read and rewrite, then mark as Processed")
