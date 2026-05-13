# Facebook Content Automation - Runbook

## Workflow: You and Lifestyle

### Overview
Automated posting from Google Sheets to Facebook with AI image generation via Nano Banana Pro.

### Trigger
- **Type:** Schedule Trigger
- **Frequency:** Every 30 minutes
- **Timezone:** Asia/Colombo

### Data Flow

```
1. Schedule Trigger
   ↓
2. Get Unpublished Posts (Google Sheets)
   ↓
3. Filter Unpublished (Published = NO)
   ↓
4. Process One by One
   ↓
5. Validate Input (has PostID?)
   ├─ Invalid → Discord alert → Stop
   ↓
6. Add Run Metadata (run_id, dedup_key, image_path)
   ↓
7. Generate Image (Nano Banana Pro)
   ├─ Error → Post Text Only (Fallback)
   ↓
8. Post to Facebook (Image + Text)
   ├─ Error → Log Failure
   ↓
9. Mark Success / Update Sheet
   ↓
10. Discord Notification (Success/Failure)
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `YAL_N8N_SHEET_ID` | Google Sheet ID for n8n connection | Yes |
| `YAL_FACEBOOK_PAGE_ID` | Facebook Page ID | Yes |
| `YAL_FACEBOOK_ACCESS_TOKEN` | Facebook Page Access Token | Yes |
| `DISCORD_WEBHOOK_URL` | Discord webhook for notifications | Yes |

### Google Sheet Structure (n8n Connection Sheet)

| Column | Field | Description |
|--------|-------|-------------|
| A | PostID | Unique identifier |
| B | PostContent | Facebook post text |
| C | ImagePrompt | AI image generation prompt |
| D | Category | Post category |
| E | PostTime | Scheduled time (optional) |
| F | Published | YES/NO/FAILED |
| G | PublishedAt | Timestamp when posted |
| H | FacebookPostID | ID of posted Facebook content |
| I | SourceRow | Reference to source row |

### Idempotency
- **Dedup Key:** `PostID + timestamp`
- **Run ID:** Unique per execution
- **Prevents:** Duplicate posts if workflow reruns

### Error Handling

| Scenario | Action |
|----------|--------|
| Image generation fails | Falls back to text-only post |
| Facebook post fails (image) | Retries 3x, then logs failure |
| Facebook post fails (text) | Retries 3x, then logs failure |
| Invalid input (no PostID) | Discord alert, stops processing |

### Notifications (Discord)

**Success:**
```
✅ Facebook Post Success | You & Lifestyle

Post ID: {PostID}
Facebook Post ID: {facebook_post_id}
Image: {filename}
Started: {timestamp}
Completed: {timestamp}
Run ID: {run_id}
```

**Failure:**
```
❌ Facebook Post Failed | You & Lifestyle

Post ID: {PostID}
Error: {error_message}
Failed At: {timestamp}
Run ID: {run_id}

Check Google Sheet for details.
```

### Image Storage
- **Path:** `/Users/pruthuvipraveen/.openclaw/workspace/facebook-automation/images/`
- **Naming:** `{timestamp}-post-{PostID}.png`
- **Resolution:** 1K (1024x1024)
- **Format:** PNG

### Manual Intervention
If a post fails:
1. Check Discord notification for error details
2. Review the Google Sheet (status = FAILED)
3. Fix the issue (content, credentials, etc.)
4. Change status back to NO
5. Workflow will retry on next run

### Duplicating for Other Pages

To create for Evolvarium or Growthopia:
1. Duplicate the workflow JSON
2. Change env vars:
   - `YAL_N8N_SHEET_ID` → `EVO_N8N_SHEET_ID` or `GRO_N8N_SHEET_ID`
   - `YAL_FACEBOOK_PAGE_ID` → `EVO_FACEBOOK_PAGE_ID` or `GRO_FACEBOOK_PAGE_ID`
   - `YAL_FACEBOOK_ACCESS_TOKEN` → `EVO_FACEBOOK_ACCESS_TOKEN` or `GRO_FACEBOOK_ACCESS_TOKEN`
3. Update Discord message prefix
4. Import to n8n

### Troubleshooting

**No posts being processed:**
- Check Google Sheet has rows with Published = NO
- Verify YAL_N8N_SHEET_ID is correct
- Check Google Sheets credentials in n8n

**Image generation fails:**
- Verify GEMINI_API_KEY is set in environment
- Check Nano Banana Pro skill is installed
- Review Execute Command node error output

**Facebook posts fail:**
- Verify FACEBOOK_ACCESS_TOKEN is valid and not expired
- Check FACEBOOK_PAGE_ID is correct
- Ensure token has `publish_posts` permission

**Discord notifications not received:**
- Verify DISCORD_WEBHOOK_URL is correct
- Check webhook channel permissions
