#!/usr/bin/env python3
"""Fix misaligned data in n8n sheet"""

from google.oauth2 import service_account
from googleapiclient.discovery import build
import warnings
warnings.filterwarnings('ignore')

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

creds = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
service = build('sheets', 'v4', credentials=creds)

# Read all data
result = service.spreadsheets().values().get(
    spreadsheetId=N8N_SHEET,
    range='Sheet1!A2:J'
).execute()

rows = result.get('values', [])
print(f'Found {len(rows)} rows to fix')

# Clear all data first
service.spreadsheets().values().clear(
    spreadsheetId=N8N_SHEET,
    range='Sheet1!A2:J'
).execute()

# Rewrite with correct column alignment
# A:PostID, B:PostContent, C:ImagePrompt, D:ImagePath, E:Category, F:PostTime, G:Published, H:PublishedAt, I:FacebookPostID, J:SourceRow
fixed_rows = []
for i, row in enumerate(rows, start=1):
    # Extract values (handle missing columns)
    post_id = str(i)
    post_content = row[1] if len(row) > 1 else ''
    image_prompt = row[2] if len(row) > 2 else ''
    image_path = row[3] if len(row) > 3 else ''
    # Published status was in wrong column (PostTime), fix it
    published = row[5] if len(row) > 5 and row[5] == 'NO' else 'NO'
    source_row = row[9] if len(row) > 9 else str(i)
    
    fixed_rows.append([
        post_id,        # A: PostID
        post_content,   # B: PostContent
        image_prompt,   # C: ImagePrompt
        image_path,     # D: ImagePath
        '',             # E: Category (empty for now)
        '',             # F: PostTime (empty = post immediately)
        published,      # G: Published (NO = unpublished)
        '',             # H: PublishedAt
        '',             # I: FacebookPostID
        source_row      # J: SourceRow
    ])

# Write back
service.spreadsheets().values().update(
    spreadsheetId=N8N_SHEET,
    range='Sheet1!A2',
    valueInputOption='RAW',
    body={'values': fixed_rows}
).execute()

print(f'✅ Fixed {len(fixed_rows)} rows')
print('Column alignment: PostID, PostContent, ImagePrompt, ImagePath, Category, PostTime, Published, PublishedAt, FacebookPostID, SourceRow')

# Verify
result = service.spreadsheets().values().get(
    spreadsheetId=N8N_SHEET,
    range='Sheet1!A2:G2'
).execute()
values = result.get("values", [])
if values:
    print('\nFirst row verification:', values[0])
