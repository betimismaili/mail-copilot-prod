# OpenAI Setup Guide

## Step 1: Create OpenAI Account

1. Go to https://platform.openai.com/signup
2. Sign up with your email (or use Google/Microsoft sign-in)
3. Verify your email if prompted

## Step 2: Add Payment Method

⚠️ **Important**: OpenAI requires a payment method, but you get $5 free credits for testing.

1. Go to https://platform.openai.com/account/billing/overview
2. Click **"Add payment method"**
3. Enter your credit card details
4. The app will cost approximately **$0.01-0.05 per email** processed (very cheap for testing)

## Step 3: Create API Key

1. Go to https://platform.openai.com/api-keys
2. Click **"Create new secret key"**
3. Name it: `mail-copilot-dev`
4. Click **"Create secret key"**
5. **IMPORTANT**: Copy the key immediately (starts with `sk-proj-...`)
   - You won't be able to see it again!
   - It looks like: `sk-proj-abc123...xyz789`

## Step 4: Add to .env.local

1. Open `.env.local` in your project
2. Find the line: `OPENAI_API_KEY=sk-your_openai_api_key`
3. Replace with your actual key: `OPENAI_API_KEY=sk-proj-abc123...xyz789`
4. Save the file

## ✅ Done!

Your OpenAI setup is complete. The app will use GPT-4o for email classification.

## Testing Your Key

You can test if your key works by running this in your terminal:

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY_HERE"
```

If it returns a JSON list of models, you're good to go!

## Cost Estimate

For ~400 emails/day:
- Classification: ~$0.02 per email
- **Monthly cost**: ~$240 (400 emails × 30 days × $0.02)
- For testing (10 emails): ~$0.20

💡 **Tip**: Start with just a few test emails to keep costs low during development.
