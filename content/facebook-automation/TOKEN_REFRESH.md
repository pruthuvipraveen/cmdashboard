# Getting a Fresh Facebook Access Token

## Option 1: Use Facebook Graph API Explorer (Quickest)

1. Go to: https://developers.facebook.com/tools/explorer/

2. In the top right:
   - Select your app: **"You and Lifestyle"** (or whatever app you created)
   - Select User Token or Page Token

3. Click **"Generate Access Token"**

4. If you need a Page token:
   - In the left panel, find "Page Access Token"
   - Select your page: **You and Lifestyle**
   - Copy the token

5. The token format should start with: `EAA...`

## Option 2: Use Your Existing Meta App

1. Go to: https://developers.facebook.com/apps/

2. Select your app

3. Go to **Products > Facebook Login > Settings**

4. Or go directly to **Tools > Access Token Debugger**

5. Generate a new token with these permissions:
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `pages_show_list`

## Update the Script

Once you have the new token, update `fb_manager.py`:

```python
ACCESS_TOKEN = "YOUR_NEW_TOKEN_HERE"
```

Or set as environment variable:
```bash
export FB_ACCESS_TOKEN="YOUR_NEW_TOKEN"
```

## Test the Token

Run this to verify it works:
```bash
cd ~/.openclaw/workspace/facebook-automation
python3 fb_manager.py list
```

---

## Current Status

❌ Token expired on: Thursday, 05-Feb-26 08:00:00 PST

Need a new token to continue posting.
