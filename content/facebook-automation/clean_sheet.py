#!/usr/bin/env python3
"""Clean up The Triple Thread - Content Queue (Source Sheet)

This script clears processed/empty rows from the CONTENT QUEUE (source sheet)
where raw viral posts are pasted. The READY TO POST sheet is preserved as a 
content database and should NOT be cleared.
"""

import warnings
warnings.filterwarnings('ignore')

from google.oauth2 import service_account
from googleapiclient.discovery import build
from collections import OrderedDict

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
# SOURCE SHEET (Content Queue) - This is what gets cleared
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'

def get_service():
    creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=creds)

def clean_content_queue():
    """Clean the Content Queue sheet - remove processed and empty rows"""
    service = get_service()
    
    # Read all data from SOURCE sheet (Content Queue)
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_MANUAL_SHEET,
        range='Sheet1!A1:E'
    ).execute()
    
    rows = result.get('values', [])
    if not rows:
        print("Sheet is empty")
        return
    
    headers = rows[0]
    print(f"Headers: {headers}")
    print(f"Total rows (with header): {len(rows)}")
    
    # Process data rows
    data_rows = rows[1:]
    
    # Find rows to keep (not processed, not empty, not failed)
    rows_to_keep = []
    rows_to_delete = []
    
    for i, row in enumerate(data_rows, start=2):  # start=2 for actual row number
        # Check if row has content in PostContent column (C = index 2)
        has_content = len(row) > 2 and row[2] and row[2].strip()
        status = row[3] if len(row) > 3 else ''
        
        if not has_content:
            # Empty row - mark for deletion
            rows_to_delete.append(i)
        elif status in ['Processed', 'FAILED - Rewrite Error', 'Processing']:
            # Already processed or failed - mark for deletion
            rows_to_delete.append(i)
        else:
            # Keep this row (Ready, PENDING, or no status)
            # Ensure row has all 5 columns
            while len(row) < 5:
                row.append('')
            rows_to_keep.append(row)
    
    print(f"Rows to keep: {len(rows_to_keep)}")
    print(f"Rows to delete: {len(rows_to_delete)}")
    
    if not rows_to_delete:
        print("\n✅ No cleanup needed - all rows are active")
        return
    
    # Clear the entire data section (keep header)
    print("\nClearing data rows...")
    if len(rows) > 1:
        service.spreadsheets().values().clear(
            spreadsheetId=YAL_MANUAL_SHEET,
            range=f'Sheet1!A2:E{len(rows)}'
        ).execute()
    
    # Write back only the rows to keep
    if rows_to_keep:
        print(f"Writing back {len(rows_to_keep)} active rows...")
        service.spreadsheets().values().update(
            spreadsheetId=YAL_MANUAL_SHEET,
            range=f'Sheet1!A2:E{len(rows_to_keep) + 1}',
            valueInputOption='RAW',
            body={'values': rows_to_keep}
        ).execute()
    
    # Summary
    print("\n" + "="*50)
    print("CONTENT QUEUE CLEANUP COMPLETE")
    print("="*50)
    print(f"Source Sheet: yal-fb-viral-posts")
    print(f"Sheet ID: {YAL_MANUAL_SHEET}")
    print(f"Rows kept (active): {len(rows_to_keep)}")
    print(f"Rows removed: {len(rows_to_delete)}")
    print(f"  - Empty rows: {sum(1 for i in rows_to_delete if i <= len(data_rows) and (len(data_rows[i-2]) <= 2 or not data_rows[i-2][2].strip() if len(data_rows[i-2]) > 2 else True))}")
    print(f"  - Processed/Failed rows: {len(rows_to_delete) - sum(1 for i in rows_to_delete if i <= len(data_rows) and (len(data_rows[i-2]) <= 2 or not data_rows[i-2][2].strip() if len(data_rows[i-2]) > 2 else True))}")
    print("\n✅ Ready to Post sheet preserved as content database")

if __name__ == '__main__':
    clean_content_queue()
