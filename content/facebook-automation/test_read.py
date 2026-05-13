#!/usr/bin/env python3
import sys
sys.path.insert(0, '.')
from google_sheets_integration import get_service, YAL_MANUAL_SHEET
service = get_service()
result = service.spreadsheets().values().get(
    spreadsheetId=YAL_MANUAL_SHEET,
    range='Sheet1!A2:E'
).execute()
rows = result.get('values', [])
print(f"Total rows: {len(rows)}")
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
print(f"Unprocessed posts: {len(posts)}")
for p in posts[:5]:
    print(p)