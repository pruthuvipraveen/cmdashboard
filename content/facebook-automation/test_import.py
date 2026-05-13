#!/usr/bin/env python3
import sys
print("Importing...")
sys.path.insert(0, '.')
try:
    from google_sheets_integration import get_service
    print("Imported successfully")
except Exception as e:
    print(f"Import error: {e}")