#!/usr/bin/env python3
import sys
sys.path.insert(0, '.')
from google_sheets_integration import get_service, YAL_MANUAL_SHEET
import warnings
warnings.filterwarnings('ignore')

service = get_service()
result = service.spreadsheets().values().get(
    spreadsheetId=YAL_MANUAL_SHEET,
    range='Sheet1!A2:E'
).execute()
rows = result.get('values', [])
print(f'Total rows: {len(rows)}')
for i, row in enumerate(rows[:5]):
    print(f'Row {i}: {row}')