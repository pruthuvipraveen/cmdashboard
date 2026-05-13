# Workflow Fix Summary

## Issues Identified & Fixed

### 1. ❌ Critical: Execute Command Node Not Available
**Problem:** n8n instance doesn't have `n8n-nodes-base.executeCommand` node type
**Fix:** Removed the node entirely

### 2. ❌ Trigger Configuration Error
**Problem:** Schedule Trigger had Google Sheets parameters (wrong node type usage)
**Fix:** Separated into proper nodes:
- Schedule Trigger (time-based only)
- Get Unpublished Posts (Google Sheets node)

### 3. ✅ Image Generation Outsourced
**New Process:**
1. **I generate images** using Nano Banana Pro skill (outside n8n)
2. **n8n just posts** pre-generated images to Facebook
3. **Simpler workflow** - no external command execution needed

---

## Updated Flow

```
Schedule Trigger (every 30 min)
    ↓
Get Unpublished Posts (Google Sheets)
    ↓
Filter Unpublished (Published = NO)
    ↓
Process One by One
    ↓
Validate Input (has PostID?)
    ↓
Add Run Metadata (set image path)
    ↓
Has Image? (check ImagePrompt)
    ├─ Yes → Post to Facebook (Image)
    └─ No  → Post Text Only
    ↓
Mark Success
    ↓
Update Sheet (Published=YES)
    ↓
Discord Notification
```

---

## Key Changes in workflow-you-and-lifestyle.json

| Node | Status | Change |
|------|--------|--------|
| Schedule Trigger | ✅ Fixed | Removed Google Sheets params |
| Get Unpublished Posts | ✅ Fixed | Added as separate node |
| Generate Image | ❌ Removed | Now done externally by me |
| Has Image? | ✅ New | Conditional check for image posting |
| Post to Facebook (Image) | ✅ Updated | Uses pre-generated image path |
| Post Text Only | ✅ Renamed | Clearer naming |

---

## What You Need to Do

### 1. Create Service Account Credential
```
Credentials → Create credential
→ Google Service Account API
→ Paste contents of: codesightmedia-577f071f3488.json
→ Name: google-sheets-service-account
```

### 2. Set Environment Variables
```bash
YAL_N8N_SHEET_ID=18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk
YAL_FACEBOOK_PAGE_ID=your_page_id
YAL_FACEBOOK_ACCESS_TOKEN=your_token
DISCORD_WEBHOOK_URL=your_webhook
```

### 3. Import Updated Workflow
```
Workflows → Import from File
→ Select: workflow-you-and-lifestyle.json
→ Activate
```

---

## Process Flow (Complete)

### Step 1: You Add Content
Paste scraped posts to Manual Input Sheet

### Step 2: GPT Rewriting
```bash
python process_posts.py --brand yal --model gpt-4o
```
This creates PostContent + ImagePrompt in n8n sheet

### Step 3: I Generate Images
I run Nano Banana Pro to create images:
```bash
uv run .../nano-banana-pro/scripts/generate_image.py \
  --prompt "{ImagePrompt}" \
  --filename "facebook-automation/images/{timestamp}-post-{ID}.png"
```

### Step 4: n8n Posts Automatically
- Runs every 30 minutes
- Reads n8n sheet
- Posts to Facebook (with pre-generated image)
- Updates sheet status
- Sends Discord notification

---

## Error Handling

| Scenario | Action |
|----------|--------|
| Image missing | Falls back to text-only post |
| Facebook post fails | Retries 3x, then marks FAILED |
| Invalid input (no PostID) | Discord alert, skips row |
| Google Sheets error | Marks FAILED, Discord alert |

---

## Testing

1. Add test post to Manual Input Sheet
2. Run: `python process_posts.py --dry-run`
3. I generate image for the test post
4. Import workflow to n8n
5. Create credentials
6. Set env vars
7. Activate workflow
8. Check Discord for notifications
