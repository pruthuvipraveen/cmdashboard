#!/usr/bin/env python3
"""
Facebook Auto-Poster with Telegram Notifications
Runs fb_manager.py and sends Telegram updates
"""

import subprocess
import re
import json
import sys
import os

def send_telegram(message):
    """Send Telegram message via OpenClaw"""
    print(f"\n[[TELEGRAM_SEND]]{message}[[/TELEGRAM_SEND]]\n")
    sys.stdout.flush()

def main():
    """Run the posting script and capture notifications"""
    script_dir = Path(__file__).parent
    
    # Run the posting script
    print("🚀 Starting Facebook auto-poster...")
    send_telegram("🚀 Starting Facebook posting session...")
    
    process = subprocess.Popen(
        [sys.executable, str(script_dir / 'fb_manager.py'), 'post-all'],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        cwd=str(script_dir)
    )
    
    posted_count = 0
    failed_count = 0
    last_post_id = None
    
    # Stream output and capture notifications
    for line in process.stdout:
        line = line.rstrip()
        print(line)  # Show output
        
        # Capture successful posts
        if "Posted text successfully" in line or "Posted photo successfully" in line:
            match = re.search(r'Post ID: (\d+)', line)
            if match:
                post_id = match.group(1)
                posted_count += 1
                send_telegram(f"✅ Posted to Facebook! Post ID: {post_id}")
        
        # Capture failed posts
        elif "Failed to post" in line:
            failed_count += 1
        
        # Capture rate limit messages
        elif "Rate limit hit" in line:
            send_telegram(f"⏳ {line}")
        
        # Capture summary
        elif "posts published" in line.lower():
            send_telegram(f"📊 Session complete: {line}")
    
    process.wait()
    
    # Final summary
    summary = f"📊 Posting complete! Posted: {posted_count}, Failed: {failed_count}"
    print(f"\n{summary}")
    send_telegram(summary)
    
    return process.returncode

if __name__ == '__main__':
    from pathlib import Path
    sys.exit(main())
