# Deployment Guide

This guide covers deploying SlotSwapper to popular hosting platforms.

## Prerequisites

Before deploying, ensure:
1. You have a Supabase project set up with the database schema from `database-setup.sql`
2. You have your Supabase credentials (URL and anon key)
3. The application builds successfully locally (`npm run build`)

---

## Vercel Deployment

Vercel is recommended for frontend deployment as it has excellent Vite support.

### Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Framework Preset: Vite
   - Root Directory: ./

3. **Configure Environment Variables**
   In Vercel project settings, add:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Deploy**
   - Click "Deploy"
   - Your app will be live at `https://your-project.vercel.app`

### Custom Domain (Optional)
- Go to Project Settings > Domains
- Add your custom domain and follow DNS configuration steps

---

## Netlify Deployment

### Steps:

1. **Push to GitHub** (same as Vercel)

2. **Connect to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" > "Import an existing project"
   - Connect to your GitHub repository

3. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Base directory: (leave empty)

4. **Configure Environment Variables**
   In Site settings > Environment variables, add:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Deploy**
   - Click "Deploy site"
   - Your app will be live at `https://your-site.netlify.app`

---

## Render Deployment

Render can host both static sites and web services.

### Static Site Deployment:

1. **Push to GitHub** (same as above)

2. **Create New Static Site**
   - Go to [render.com](https://render.com)
   - Click "New" > "Static Site"
   - Connect your repository

3. **Configure Build**
   - Build Command: `npm run build`
   - Publish Directory: `dist`

4. **Environment Variables**
   Add in the dashboard:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Deploy**
   - Click "Create Static Site"
   - Your app will be live at `https://your-app.onrender.com`

---

## Self-Hosting with Docker

### Dockerfile

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

Create `nginx.conf` in the project root:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Build and Run

```bash
# Build the image
docker build \
  --build-arg VITE_SUPABASE_URL=your_url \
  --build-arg VITE_SUPABASE_ANON_KEY=your_key \
  -t slotswapper .

# Run the container
docker run -p 8080:80 slotswapper
```

Access at `http://localhost:8080`

---

## Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      args:
        VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
        VITE_SUPABASE_ANON_KEY: ${VITE_SUPABASE_ANON_KEY}
    ports:
      - "8080:80"
    restart: unless-stopped
```

Create `.env` file (don't commit this):
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run:
```bash
docker-compose up -d
```

---

## Environment Variables Reference

Required environment variables for all deployments:

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | `eyJhbGc...` |

Get these from: Supabase Dashboard > Project Settings > API

---

## Post-Deployment Checklist

After deploying:

1. **Test Authentication**
   - Sign up with a new account
   - Sign in with existing account
   - Verify profile creation

2. **Test Event Management**
   - Create an event
   - Update event status
   - Delete an event

3. **Test Swap Workflow**
   - Mark event as swappable
   - View marketplace
   - Create swap request (requires 2 accounts)
   - Accept/reject swap request

4. **Check Error Handling**
   - Try invalid operations
   - Check browser console for errors
   - Verify error messages display correctly

5. **Performance Check**
   - Check page load times
   - Verify images and assets load
   - Test on mobile devices

---

## Troubleshooting

### Build Fails
- Ensure all dependencies are installed: `npm install`
- Check for TypeScript errors: `npm run typecheck`
- Verify environment variables are set correctly

### Authentication Not Working
- Verify Supabase credentials in environment variables
- Check Supabase project is active
- Confirm database schema is set up correctly

### CORS Errors
- Ensure Supabase URL is correct
- Check that you're using the anon key, not the service role key
- Verify your deployment URL is added to Supabase allowed URLs (if restricted)

### Events Not Loading
- Check browser console for errors
- Verify RLS policies are set up correctly in database
- Confirm user is authenticated

### Swap Logic Issues
- Ensure both users have events marked as swappable
- Verify swap requests table exists
- Check that receiver is responding to correct request

---

## Monitoring

Consider adding:

1. **Error Tracking**: Sentry, LogRocket, or Bugsnag
2. **Analytics**: Google Analytics, Plausible, or Fathom
3. **Performance**: Lighthouse CI, WebPageTest
4. **Uptime**: UptimeRobot, Pingdom

---

## Scaling Considerations

As your application grows:

1. **Database Optimization**
   - Add indexes on frequently queried columns (already done)
   - Consider database read replicas for heavy traffic
   - Implement caching with Redis or similar

2. **Frontend Optimization**
   - Implement code splitting
   - Add service worker for offline support
   - Use CDN for static assets

3. **Real-time Updates**
   - Implement Supabase Realtime subscriptions
   - Add WebSocket notifications for swap requests

4. **Rate Limiting**
   - Implement rate limiting on Supabase functions
   - Add client-side request throttling

---

## Security Hardening

Before going to production:

1. **Review RLS Policies**
   - Ensure all tables have appropriate policies
   - Test with different user roles
   - Verify no data leaks

2. **API Key Management**
   - Never commit `.env` files
   - Rotate keys periodically
   - Use separate keys for dev/staging/prod

3. **HTTPS Only**
   - Enable HTTPS redirect on hosting platform
   - Set secure cookie flags
   - Implement HSTS headers

4. **Content Security Policy**
   - Add CSP headers via hosting platform
   - Restrict external resource loading

---

## Backup and Recovery

1. **Database Backups**
   - Supabase automatically backs up your database
   - Enable point-in-time recovery in Supabase settings
   - Export data regularly for additional safety

2. **Code Backups**
   - Keep code in version control (Git)
   - Tag releases
   - Document deployment process

---

## Support

For deployment help:
- Vercel: [vercel.com/docs](https://vercel.com/docs)
- Netlify: [docs.netlify.com](https://docs.netlify.com)
- Render: [render.com/docs](https://render.com/docs)
- Supabase: [supabase.com/docs](https://supabase.com/docs)
