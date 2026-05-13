#!/usr/bin/env python3
import subprocess
import sys
import os

cmd = [sys.executable, 'process_daily.py', '--skip-images', '--batch-limit', '1']
try:
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    print(result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr, file=sys.stderr)
    sys.exit(result.returncode)
except subprocess.TimeoutExpired:
    print("ERROR: Script timed out after 30 seconds")
    sys.exit(1)