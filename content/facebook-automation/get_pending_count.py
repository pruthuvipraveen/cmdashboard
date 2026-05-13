#!/usr/bin/env python3
import sys
sys.path.insert(0, '.')

from google_sheets_integration import get_service, get_pending_posts

service = get_service()
pending = get_pending_posts(service)
print(len(pending))