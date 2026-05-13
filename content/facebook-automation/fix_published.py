#!/usr/bin/env python3
"""Fix Published status - only mark as YES if there's a real Facebook Post ID"""

import warnings
warnings.filterwarnings('ignore')

from google.oauth2 import service_account
from googleapiclient.discovery import build
import time

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def get_service():
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=creds)

def is_real_facebook_id(fb_id):
    """Real Facebook post IDs contain underscore and are long"""
    if not fb_id:
        return False
    fb_id = str(fb_id)
    return '_' in fb_id and len(fb_id) > 20

def fix_published_status():
    service = get_service()
    
    # Read all data
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:I'
    ).execute()
    
    rows = result.get('values', [])
    
    print(f"Checking {len(rows)} posts...")
    
    # Build update data - use batch update instead of individual calls
    update_data = []
    
    for i, row in enumerate(rows, start=2):
        # Ensure row has 9 columns
        while len(row) < 9:
            row.append('')
        
        fb_id = row[8] if len(row) > 8 else ''
        current_published = row[6] if len(row) > 6 else ''
        
        # Determine if truly published
        if is_real_facebook_id(fb_id):
            if current_published != 'YES':
                update_data.append({
                    'range': f'Sheet1!G{row_num}:I{row_num}',
                    'values': [['YES', '', fb_id]]
                })
        else:
            # Not really published
            if current_published == 'YES' or fb_id:
                update_data.append({
                    'range': f'Sheet1!G{i}:I{i}',
                    'values': [['NO', '', '']]
                })
    
    print(f"Updates needed: {len(update_data)}")
    
    # Use batch update with delay
    batch_size = 20
    for batch_start in range(0, len(update_data), batch_size):
        batch = update_data[batch_start:batch_start + batch_size]
        
        body = {
            'valueInputOption': 'RAW',
            'data': batch
        }
        
        service.spreadsheets().values().batchUpdate(
            spreadsheetId=YAL_N8N_SHEET,
            body=body
        ).execute()
        
        print(f"  Updated batch {batch_start//batch_size + 1}/{(len(update_data)-1)//batch_size + 1}")
        time.sleep(2)  # Rate limit delay
    
    # Count final state
    result2 = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!G2:G'
    ).execute()
    
    pub_values = result2.get('values', [])
    unpublished = sum(1 for v in pub_values if not v or v[0] != 'YES')
    published = len(pub_values) - unpublished
    
    print("\n" + "="*50)
    print("PUBLISHED STATUS FIXED")
    print("="*50)
    print(f"Total posts: {len(rows)}")
    print(f"  - Unpublished (ready to post): {unpublished}")
    print(f"  - Published (verified): {published}")

if __name__ == '__main__':
    fix_published_status()
