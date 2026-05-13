import sys
sys.path.insert(0, '.')
from google_sheets_integration import get_service, YAL_MANUAL_SHEET
service = get_service()
result = service.spreadsheets().values().get(
    spreadsheetId=YAL_MANUAL_SHEET,
    range='Sheet1!A2:E'
).execute()
rows = result.get('values', [])
status_count = {}
for row in rows:
    status = row[3] if len(row) > 3 else ''
    status_count[status] = status_count.get(status, 0) + 1
print(status_count)
ready = [row for row in rows if (len(row) > 3 and row[3] in ('', 'Ready', 'PENDING'))]
print(f'Ready rows: {len(ready)}')