# Google OAuth Setup - Step by Step Walkthrough

## Overview
Google OAuth lets users sign in with their Google account and gives your app permission to read their Gmail.

**Time needed**: ~15 minutes
**Cost**: FREE

---

## Step 1: Go to Google Cloud Console

1. Open **https://console.cloud.google.com**
2. Sign in with your Google account (use your personal or work Gmail)

---

## Step 2: Create a New Project

1. At the top of the page, click the **project dropdown** (says "Select a project" or shows current project name)
2. Click **"NEW PROJECT"** (top right of the popup)
3. Fill in:
   - **Project name**: `Mail Copilot` (or anything you like)
   - **Organization**: Leave as "No organization"
4. Click **"CREATE"**
5. Wait ~10 seconds for project creation
6. You'll see a notification in the top right when it's ready
7. Click **"SELECT PROJECT"** in the notification (or select it from the dropdown)

---

## Step 3: Enable Gmail API

1. In the left sidebar, click **"APIs & Services"** → **"Library"**
   - Or use the search bar at the top and search for "API Library"

2. In the search box, type: **"Gmail API"**

3. Click on **"Gmail API"** in the results

4. Click the blue **"ENABLE"** button

5. Wait a few seconds - you should see a green checkmark

---

## Step 4: Configure OAuth Consent Screen

Before creating credentials, you need to set up the consent screen (what users see when they sign in).

1. In the left sidebar, click **"OAuth consent screen"**

2. Choose **"External"** (this allows any Google user to sign in)
   - Click **"CREATE"**

3. **Fill in the App information**:

   **App name**: `Mail Copilot`

   **User support email**: Select your email from the dropdown

   **App logo**: (Optional - skip for now)

   **Application home page**: Leave blank for now

   **Application privacy policy link**: Leave blank (or add later)

   **Application terms of service link**: Leave blank (or add later)

   **Authorized domains**: Leave blank for now

   **Developer contact information**: Enter your email

4. Click **"SAVE AND CONTINUE"**

5. **Scopes page**:
   - Click **"ADD OR REMOVE SCOPES"**
   - In the search/filter box, type: `gmail`
   - Check these 3 boxes:
     - ✅ `.../auth/gmail.readonly` - "Read all resources and their metadata—no write operations"
     - ✅ `.../auth/gmail.modify` - "View and modify but not delete your email"
     - ✅ `.../auth/userinfo.email` - "See your primary Google Account email address"
   - Click **"UPDATE"** at the bottom
   - Click **"SAVE AND CONTINUE"**

6. **Test users page**:
   - Click **"ADD USERS"**
   - Enter your Gmail address (the one you'll use for testing)
   - Click **"ADD"**
   - Click **"SAVE AND CONTINUE"**

7. **Summary page**:
   - Review everything
   - Click **"BACK TO DASHBOARD"**

---

## Step 5: Create OAuth Credentials

Now you'll create the actual credentials (Client ID and Secret).

1. In the left sidebar, click **"Credentials"**

2. Click **"+ CREATE CREDENTIALS"** (at the top)

3. Select **"OAuth client ID"**

4. **Fill in the form**:

   **Application type**: Select **"Web application"**

   **Name**: `Mail Copilot Web Client` (or anything descriptive)

   **Authorized JavaScript origins**: Leave blank (not needed for this flow)

   **Authorized redirect URIs**:
   - Click **"+ ADD URI"**
   - Enter: `http://localhost:3000/api/auth/google/callback`
   - ⚠️ **Important**: Make sure there's no trailing slash!
   - Click **"+ ADD URI"** again (for production later)
   - Enter: `https://your-domain.vercel.app/api/auth/google/callback`
     - (You can update this later when you deploy)

5. Click **"CREATE"**

---

## Step 6: Copy Your Credentials

A popup will appear with your credentials:

### Client ID
- Looks like: `123456789-abc123xyz.apps.googleusercontent.com`
- Click the **copy icon** 📋
- **Save this** - you'll paste it into `.env.local`

### Client Secret
- Looks like: `GOCSPX-abc123xyz789`
- Click the **copy icon** 📋
- ⚠️ **Keep this secret!** Never share it or commit it to GitHub
- **Save this** - you'll paste it into `.env.local`

Click **"OK"** to close the popup.

---

## Step 7: Add Credentials to .env.local

1. Open `.env.local` in your project

2. Find these lines:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

3. Replace with your actual values:
   ```env
   GOOGLE_CLIENT_ID=123456789-abc123xyz.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-abc123xyz789
   ```

4. **Save the file** (Cmd+S or Ctrl+S)

---

## Step 8: Restart Your Dev Server

The dev server needs to restart to pick up the new environment variables.

1. Go to your terminal where `npm run dev` is running
2. Press **Ctrl+C** to stop it
3. Run: `npm run dev`
4. Wait for: `✓ Ready in XXXms`

---

## ✅ Google OAuth Setup Complete!

Your Google OAuth is ready. Here's what you can do now:

- ✅ Users can sign in with their Google account
- ✅ App can read emails from Gmail
- ✅ App can create drafts in Gmail

---

## 🧪 Test Your Setup

1. Open **http://localhost:3000** in your browser
2. Click **"Sign in with Google"**
3. You should see the Google sign-in page
4. Sign in with your test account
5. You'll see a consent screen asking for permissions:
   - ✅ Read your email messages and settings
   - ✅ Manage drafts and send emails
6. Click **"Continue"** or **"Allow"**
7. You should be redirected to `/dashboard` and see your email in the header!

---

## 🐛 Troubleshooting

### "Error 400: redirect_uri_mismatch"
**Problem**: The redirect URI doesn't match what you configured.

**Solution**:
1. Go back to Google Cloud Console → Credentials
2. Click on your OAuth client
3. Make sure "Authorized redirect URIs" includes:
   - `http://localhost:3000/api/auth/google/callback`
4. Check for typos (no trailing slash, correct port)
5. Save and try again

### "Access blocked: This app's request is invalid"
**Problem**: You haven't configured the OAuth consent screen properly.

**Solution**:
1. Go to OAuth consent screen
2. Make sure you added the Gmail scopes
3. Make sure your email is in the test users list
4. Save and try again

### "This app isn't verified"
**This is normal!** During development, Google shows this warning.

**Solution**:
1. Click **"Advanced"** (at the bottom left)
2. Click **"Go to Mail Copilot (unsafe)"**
3. This is safe because it's your own app
4. When you publish, you can submit for verification

### I forgot my Client Secret
**Solution**:
1. Go to Credentials in Google Cloud Console
2. Click on your OAuth client
3. You can't view the old secret, but you can create a new one:
   - Click "Add secret" or delete and recreate the client
4. Update `.env.local` with the new secret

---

## 📝 Important Notes

### Development vs Production

**Development** (what you just set up):
- Redirect URI: `http://localhost:3000/api/auth/google/callback`
- Only test users can sign in
- Shows "unverified app" warning

**Production** (when you deploy):
- Add redirect URI: `https://your-domain.vercel.app/api/auth/google/callback`
- Submit app for verification (or keep in testing mode)
- All Google users can sign in (if verified)

### Security Best Practices

- ✅ Never commit `.env.local` to GitHub (already in `.gitignore`)
- ✅ Keep your Client Secret private
- ✅ Use different credentials for development and production
- ✅ Regularly rotate your secrets

---

## Next Steps

1. ✅ OpenAI API key configured
2. ✅ Supabase database set up
3. ✅ Google OAuth credentials configured

**You're ready to test the full login flow!** 🎉

Try signing in at **http://localhost:3000**
