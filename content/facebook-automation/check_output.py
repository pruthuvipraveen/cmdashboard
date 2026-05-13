#!/usr/bin/env python3
"""Check output sheet for today's reprocessed posts"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from google_sheets_integration import get_service, YAL_N8N_SHEET

def check_output():
    service = get_service()
    
    # Read output sheet
    result = service.spreadsheets().values().get(
        spreadsheetId=YAL_N8N_SHEET,
        range='Sheet1!A2:I'
    ).execute()
    
    rows = result.get('values', [])
    print(f"Found {len(rows)} rows in output sheet")
    print()
    
    # Show last 10 rows
    for i, row in enumerate(rows[-10:], start=len(rows)-10+2):
        if len(row) >= 2:
            post_id = row[0] if len(row) > 0 else 'N/A'
            content_preview = row[1][:100] if len(row) > 1 and row[1] else 'N/A'
            print(f"Row {i}: PostID={post_id}")
            print(f"  Content: {content_preview}...")
            print()

if __name__ == '__main__':
    check_output()
