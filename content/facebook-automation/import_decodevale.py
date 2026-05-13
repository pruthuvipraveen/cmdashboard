#!/usr/bin/env python3
"""
Import decodevale.com articles to n8n Google Sheet
"""

from google.oauth2 import service_account
from googleapiclient.discovery import build
import csv

# Configuration
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
CREDS_PATH = '/Users/pruthuvipraveen/codesightmedia-577f071f3488.json'
N8N_SHEET = '18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk'

def get_service():
    credentials = service_account.Credentials.from_service_account_file(
        CREDS_PATH, scopes=SCOPES)
    return build('sheets', 'v4', credentials=credentials)

def import_articles():
    service = get_service()
    
    # Read articles from CSV
    with open('/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/decodevale_articles.csv', 'r') as f:
        reader = csv.DictReader(f)
        articles = list(reader)
    
    print(f"Found {len(articles)} articles to import")
    
    # Prepare rows for Google Sheets
    # Columns: PostID, PostContent, ImagePrompt, Category, PostTime, Published, PublishedAt, FacebookPostID, SourceRow
    rows = []
    for i, article in enumerate(articles, start=6):  # Start at 6 (existing posts are 1-5)
        rows.append([
            str(i),  # PostID
            article['PostContent'],  # PostContent (the story summary)
            article['ImagePrompt'],  # ImagePrompt (ready for AI image gen)
            article['Category'],  # Category
            '',  # PostTime (empty = post immediately)
            'NO',  # Published
            '',  # PublishedAt
            '',  # FacebookPostID
            f'decodevale-{article["PostID"]}'  # SourceRow
        ])
    
    # Append to sheet
    service.spreadsheets().values().append(
        spreadsheetId=N8N_SHEET,
        range='Sheet1!A:I',
        valueInputOption='RAW',
        insertDataOption='INSERT_ROWS',
        body={'values': rows}
    ).execute()
    
    print(f"✅ Successfully imported {len(rows)} articles to n8n sheet!")
    print(f"   Sheet URL: https://docs.google.com/spreadsheets/d/{N8N_SHEET}")
    
    # Print summary
    categories = {}
    for article in articles:
        cat = article['Category']
        categories[cat] = categories.get(cat, 0) + 1
    
    print("\n📊 Articles by category:")
    for cat, count in sorted(categories.items()):
        print(f"   - {cat}: {count}")

if __name__ == '__main__':
    import_articles()
