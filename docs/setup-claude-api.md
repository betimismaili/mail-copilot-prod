# Anthropic Claude API Setup - Step by Step Walkthrough

## Overview
Claude API allows your app to use Claude 3.5 Sonnet for email classification and draft generation.

**Time needed**: ~2 minutes
**Cost**: Pay-per-use (~$0.015 per email)
**Free credits**: $5 for new API users

---

## Step 1: Go to Anthropic Console

1. Open **https://console.anthropic.com**
2. Click **"Sign Up"** (top right)
3. Sign up with your email (can be the same email as your Claude Pro account)
   - Or use Google/Microsoft sign-in
4. Verify your email if prompted

---

## Step 2: Add Payment Method

⚠️ **Important**: API access requires a payment method, even for free credits.

1. After logging in, you'll see a prompt to add payment
2. Click **"Add payment method"** or go to Settings → Billing
3. Enter your credit card details
4. You'll automatically get **$5 in free credits** as a new API user

**Cost estimate**:
- Testing (10 emails): ~$0.15
- Development (100 emails): ~$1.50
- Production (400 emails/day): ~$6/day or ~$180/month

---

## Step 3: Create API Key

1. In the Anthropic Console, click **"API Keys"** in the left sidebar
   - Or go directly to: https://console.anthropic.com/settings/keys

2. Click **"Create Key"** button

3. **Name your key**:
   - Enter: `mail-copilot-dev`
   - This helps you remember what it's for

4. Click **"Create Key"**

5. **IMPORTANT**: Copy the key immediately!
   - It starts with: `sk-ant-api03-...`
   - Click the **copy icon** 📋
   - You won't be able to see it again!
   - It's very long (starts with `sk-ant-api03-` followed by many characters)

---

## Step 4: Add to .env.local

1. Open `.env.local` in your project

2. Find these lines:
   ```env
   # OpenAI
   OPENAI_API_KEY=sk-your_openai_api_key

   # Or Anthropic Claude
   # ANTHROPIC_API_KEY=sk-ant-your_anthropic_api_key
   ```

3. **Comment out OpenAI** and **uncomment Claude**:
   ```env
   # OpenAI (not using this)
   # OPENAI_API_KEY=sk-your_openai_api_key

   # Anthropic Claude (using this!)
   ANTHROPIC_API_KEY=sk-ant-api03-abc123...your-actual-key
   ```

4. **Save the file** (Cmd+S or Ctrl+S)

---

## Step 5: Install Claude SDK

We need to install the Anthropic SDK for Node.js:

```bash
npm install @anthropic-ai/sdk
```

Wait for it to finish installing.

---

## Step 6: Verify Your Setup

Let's test if your API key works!

You can run this in your terminal to test:

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_API_KEY_HERE" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-3-5-sonnet-20241022",
    "max_tokens": 100,
    "messages": [
      {"role": "user", "content": "Hello, Claude!"}
    ]
  }'
```

Replace `YOUR_API_KEY_HERE` with your actual key.

If it works, you'll see a JSON response with Claude's reply!

---

## ✅ Claude API Setup Complete!

Your Claude API is ready to use. Here's what you have:

- ✅ API key configured in `.env.local`
- ✅ $5 in free credits for testing
- ✅ Payment method on file for when credits run out

---

## 🎯 Which Claude Model Should You Use?

The app is configured to use **Claude 3.5 Sonnet** by default - this is the best choice because:

✅ **Excellent at structured output** (important for JSON responses)
✅ **Great at following instructions** (categorizes emails accurately)
✅ **Fluent in Dutch** (required for draft generation)
✅ **Good balance of quality and cost**

### Alternative Options:

| Model | Best For | Cost per Email |
|-------|----------|----------------|
| Claude 3.5 Sonnet | **Recommended** - Best quality | ~$0.015 |
| Claude 3.5 Haiku | Budget option - Fast & cheap | ~$0.003 |
| Claude 3 Opus | Premium - Highest quality | ~$0.045 |

💡 **Tip**: Start with Sonnet. If you need to save costs later, you can switch to Haiku.

---

## 💰 Monitor Your Usage

1. Go to https://console.anthropic.com/settings/billing
2. You can see:
   - Current credit balance
   - Usage this month
   - Cost per day

**Set up budget alerts**:
1. Go to Settings → Billing
2. Click "Set usage limit"
3. Enter a monthly limit (e.g., $50)
4. Get notified when you approach the limit

---

## 🐛 Troubleshooting

### "Invalid API key" error
**Problem**: API key is incorrect or not formatted properly.

**Solution**:
1. Make sure key starts with `sk-ant-api03-`
2. Check for extra spaces or line breaks in `.env.local`
3. Make sure the line is uncommented (no `#` at the start)
4. Restart your dev server after changing `.env.local`

### "Insufficient credits" error
**Problem**: You've used all $5 free credits.

**Solution**:
1. Add payment method in Console
2. Credits will auto-refill when depleted

### Rate limit errors
**Problem**: Making too many requests too fast.

**Solution**:
- Our app has built-in retry logic
- For testing, wait a few seconds between requests

---

## 🔐 Security Best Practices

- ✅ Never commit `.env.local` to GitHub (already in `.gitignore`)
- ✅ Keep your API key private
- ✅ Use different keys for development and production
- ✅ Regularly rotate your keys (every 3-6 months)
- ✅ Set usage limits to prevent unexpected charges

---

## 📊 Cost Examples

Based on actual usage:

**Testing phase** (you):
- 10 test emails = ~$0.15
- 50 test emails = ~$0.75
- 100 test emails = ~$1.50

**Production** (real usage):
- 100 emails/day = ~$1.50/day = ~$45/month
- 400 emails/day = ~$6/day = ~$180/month

💡 **Your $5 free credits** = ~330 emails with Claude 3.5 Sonnet

---

## Next Steps

1. ✅ Claude API key configured
2. ⏭️ Continue with Supabase setup
3. ⏭️ Then Google OAuth setup

**You're 1/3 done with external service configuration!** 🎉
