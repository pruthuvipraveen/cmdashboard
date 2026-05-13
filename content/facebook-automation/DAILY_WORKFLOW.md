# Facebook Content Automation - DAILY WORKFLOW

## Overview
Complete end-to-end automation for Facebook content creation and posting.

## Workflow Stages

### Stage 1: Source Content Processing (Daily ~9 AM)
**Trigger:** Cron job runs daily
**Action:**
1. Read `yal-fb-viral-posts` Google Sheet (Manual Input Sheet)
2. Find rows with Status = "Ready" or blank
3. For each unprocessed post:
   - Rewrite content using GPT-4o (3 versions for 3 pages)
   - Generate image prompts
   - Save to `yal-fb-viral-posts-rewritten-content-for-n8n` sheet
   - Mark source as "Processed"
   - Generate images using Nano Banana Pro
   - Update image paths in rewritten sheet

### Stage 2: Facebook Posting (Every 15 minutes)
**Trigger:** Cron job every 15 minutes
**Action:**
1. Read `yal-fb-viral-posts-rewritten-content-for-n8n` sheet
2. Find posts with Published = "NO"
3. Check rate limits (4/hour, 15-min spacing)
4. Post to Facebook with image
5. Mark as Published = "YES"
6. Send Discord notification

## Google Sheets Structure

### Sheet 1: yal-fb-viral-posts (Source)
ID: `10hsW1LbD9HAqL_paJdxZ2OmtePeMAQIoA4s6CozH_qc`

| Column | Field | Description |
|--------|-------|-------------|
| A | SourceID | Auto-generated |
| B | PostTitle | Optional title |
| C | PostContent | **You paste viral post text here** |
| D | Status | Ready / Processing / Processed |
| E | DateAdded | Timestamp |

### Sheet 2: yal-fb-viral-posts-rewritten-content-for-n8n (Output)
ID: `18miG_5lxbdhiMsdHmtOpNcofs7_pf1uH56XDZL5Aufk`

| Column | Field | Description |
|--------|-------|-------------|
| A | PostID | Unique ID |
| B | PostContent | Rewritten content |
| C | ImagePrompt | AI image generation prompt |
| D | ImagePath | Path to generated image |
| E | Category | Post category |
| F | PostTime | Scheduled time |
| G | Published | NO / YES / FAILED |
| H | PublishedAt | Timestamp |
| I | FacebookPostID | FB post ID after publishing |
| J | SourceRow | Reference to source row |

## Rate Limits (CRITICAL)

| Limit | Value | Reason |
|-------|-------|--------|
| Per page | 4 posts/hour | Facebook spam detection |
| Across pages | 12 posts/hour | Account safety |
| Spacing | 15 minutes min | Natural appearance |
| Daily max | 96 posts/page | Sustainable growth |

## Safety Mechanisms

1. **Rate Limit Tracker** (`.rate_limit.json`)
   - Tracks all post timestamps
   - Enforces hourly/daily limits
   - Prevents accidental over-posting

2. **Idempotency**
   - PostID prevents duplicates
   - Published flag prevents re-posting

3. **Error Handling**
   - Failed posts marked as FAILED
   - Discord alerts on errors
   - Manual review required for failures

4. **Image Fallback**
   - If image generation fails, posts text-only
   - If image missing, falls back to text

## Cron Jobs

### Job 1: Daily Content Processing
```
Schedule: Every day at 9:00 AM
Action: Process new source content → Generate images → Save to output sheet
```

### Job 2: Facebook Posting
```
Schedule: Every 15 minutes
Action: Check for unpublished posts → Post with rate limiting → Discord notify
```

## File Locations

| File | Path | Purpose |
|------|------|---------|
| Python script | `facebook-automation/fb_manager.py` | Posting with rate limits |
| Rate tracker | `facebook-automation/.rate_limit.json` | Post history |
| Images | `facebook-automation/images/` | Generated images |
| Workflow doc | `facebook-automation/DAILY_WORKFLOW.md` | This file |

## Notifications

**Discord Webhook:**
- Success: Post ID, FB post ID, timestamp
- Failure: Error message, post ID, action required
- Daily summary: Posts published, queue status

## How to Add New Content

1. **Paste source content** in `yal-fb-viral-posts` (Column C)
2. **Wait for daily processing** (~9 AM) or trigger manually
3. **Check Discord** for processing completion
4. **Posting happens automatically** every 15 minutes

## Manual Override

If you need to trigger immediately:
```bash
# Process new content
cd ~/.openclaw/workspace/facebook-automation
python3 process_daily.py

# Post immediately (respects rate limits)
python3 fb_manager.py post-all
```

## Emergency Stop

To pause all posting:
1. Delete the cron job: `openclaw cron remove <job-id>`
2. Or set all posts to Published = "HOLD" in sheet

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No posts appearing | Check sheet has Published = "NO" |
| Rate limit errors | Normal - waits automatically |
| Image generation fails | Check GEMINI_API_KEY, falls back to text |
| FB token expired | Update in fb_manager.py and tokens.json |

## Created
Date: 2026-02-07
Purpose: Persistent automation workflow for The Triple Thread, Evolvarium, Growthopia, Animal Tings pages
