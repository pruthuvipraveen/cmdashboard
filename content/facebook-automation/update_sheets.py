import warnings
warnings.filterwarnings('ignore')
from google.oauth2 import service_account
from googleapiclient.discovery import build
from datetime import datetime

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
YAL_MANUAL_SHEET = '10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc'
YAL_N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

print("Connecting to Google Sheets...")
credentials = service_account.Credentials.from_service_account_file(CREDS_PATH, scopes=SCOPES)
service = build('sheets', 'v4', credentials=credentials)
print("✓ Connected")

# Read rewritten content
with open("/tmp/rewritten_7.txt") as f:
    rewritten_7 = f.read()
with open("/tmp/rewritten_8.txt") as f:
    rewritten_8 = f.read()
with open("/tmp/image_prompt_7.txt") as f:
    image_prompt_7 = f.read()
with open("/tmp/image_prompt_8.txt") as f:
    image_prompt_8 = f.read()

# Update source sheet rows 7-8 status to "Processed"
print("\nUpdating source sheet (marking rows 7-8 as Processed)...")
service.spreadsheets().values().update(
    spreadsheetId=YAL_MANUAL_SHEET,
    range='Sheet1!D7',
    valueInputOption='RAW',
    body={'values': [['Processed']]}
).execute()
service.spreadsheets().values().update(
    spreadsheetId=YAL_MANUAL_SHEET,
    range='Sheet1!D8',
    valueInputOption='RAW',
    body={'values': [['Processed']]}
).execute()
print("✓ Source rows 7-8 marked as Processed")

# Write rewritten content to output sheet
print("\nWriting rewritten content to output sheet...")

# Row 7 data
values_7 = [
    '6',  # PostID
    rewritten_7,  # PostContent
    image_prompt_7,  # ImagePrompt
    '',  # ImagePath (empty for now)
    'Viral Rewritten',  # Category
    'NO',  # Published
    '',  # PublishedAt
    '',  # FacebookPostID
    '7'  # SourceRow
]

# Row 8 data  
values_8 = [
    '7',  # PostID
    rewritten_8,  # PostContent
    image_prompt_8,  # ImagePrompt
    '',  # ImagePath (empty for now)
    'Viral Rewritten',  # Category
    'NO',  # Published
    '',  # PublishedAt
    '',  # FacebookPostID
    '8'  # SourceRow
]

# Append both rows
service.spreadsheets().values().append(
    spreadsheetId=YAL_N8N_SHEET,
    range='Sheet1!A:I',
    valueInputOption='RAW',
    insertDataOption='INSERT_ROWS',
    body={'values': [values_7, values_8]}
).execute()

print("✓ Rewritten content saved to output sheet")
print(f"  - Row 7 (SourceID 6): {len(rewritten_7)} chars")
print(f"  - Row 8 (SourceID 7): {len(rewritten_8)} chars")

print("\n=== PROBLEM 1 COMPLETE ===")
print("2 failed posts have been rewritten and saved")
