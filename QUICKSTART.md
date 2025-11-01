# Quick Start Guide - SlotSwapper

Get up and running in 5 minutes!

## Prerequisites

- Node.js 16+ installed
- A Supabase account (free)

## Step 1: Get the Code

```bash
git clone <repository-url>
cd slotswapper
npm install
```

## Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to finish setting up (2-3 minutes)
3. Go to **Project Settings** → **API**
4. Copy your **Project URL** and **anon public** key

## Step 3: Configure Environment

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=paste_your_project_url_here
VITE_SUPABASE_ANON_KEY=paste_your_anon_key_here
```

## Step 4: Set Up Database

1. In your Supabase project, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `database-setup.sql`
4. Paste into the SQL editor
5. Click **Run** (or press Cmd/Ctrl + Enter)

You should see "Success. No rows returned" - this is correct!

## Step 5: Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Step 6: Test the App

### Create Your First User
1. Click "Sign Up"
2. Enter your name, email, and password
3. Click "Sign Up"

### Create an Event
1. Click "New Event"
2. Enter title: "Team Meeting"
3. Select today's date
4. Set start time: 10:00 AM
5. Set end time: 11:00 AM
6. Click "Create Event"

### Make it Swappable
1. Find your event in the dashboard
2. Click "Make Swappable" button
3. Notice the card turns green

### Test the Swap (requires 2 accounts)

**In a new incognito/private window:**

1. Sign up with a different email
2. Create and mark an event as swappable
3. Go to "Marketplace"
4. You'll see the first user's event
5. Click "Request Swap"
6. Select your swappable slot
7. Click "Send Swap Request"

**Back in the first user's window:**

1. Go to "Requests" page
2. You'll see the incoming request
3. Review the swap details
4. Click "Accept"
5. Go to "My Calendar"
6. You now have the second user's event!

**In the second user's window:**

1. Refresh the page
2. Go to "My Calendar"
3. You now have the first user's event!

## Common Issues

### "Not authenticated" error
- Make sure you're signed in
- Try signing out and back in

### Can't see swappable slots
- Make sure you marked an event as swappable
- You can't see your own slots in the marketplace

### Database errors
- Make sure you ran the entire `database-setup.sql`
- Check that your Supabase project is active
- Verify your environment variables are correct

### Build errors
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Make sure you're using Node.js 16 or higher

## Next Steps

Now that you have it running:

1. **Explore the Code**
   - Check out `src/lib/api/` for the API logic
   - Look at `src/components/` for the UI
   - Read `database-setup.sql` to understand the schema

2. **Read the Docs**
   - `README.md` - Comprehensive documentation
   - `API.md` - API reference
   - `DEPLOYMENT.md` - How to deploy

3. **Deploy It**
   - Follow `DEPLOYMENT.md` to deploy to Vercel, Netlify, or Render
   - Share the link with friends to test swaps

4. **Customize It**
   - Change colors in components
   - Add new features
   - Implement real-time notifications

## Quick Reference

### npm Scripts
```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

### File Structure
```
src/
├── components/     # UI components
├── contexts/       # React contexts
├── lib/           # Utilities
│   ├── api/       # API functions
│   └── supabase.ts # Supabase config
└── App.tsx        # Main app
```

### Key Files
- `database-setup.sql` - Database schema
- `.env` - Environment variables (create this)
- `README.md` - Full documentation
- `API.md` - API reference

## Help

If you get stuck:

1. Check the error message in the browser console
2. Make sure your `.env` file is correct
3. Verify the database schema was created
4. Try signing out and back in
5. Check the full README.md for details

## Tips

- Use Chrome DevTools to debug (F12)
- Check the Network tab for API errors
- Use the Supabase Dashboard to view database data
- Test with 2 different browsers for multi-user testing

---

**You're all set!** Start building your schedule swap network! 🎉
