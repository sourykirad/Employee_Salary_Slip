# How to Run the Application

## Quick Start (Simplest Method)

1. **Double-click `login.html`** to open it in your default browser
   - Or right-click `login.html` → "Open with" → Choose your browser

2. **That's it!** The login page should open.

## Method 2: Using a Local Server (Recommended for Production)

Using a local server is recommended for better security and to avoid CORS issues.

### Option A: Using Python (if installed)
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Then open: `http://localhost:8000/login.html`

### Option B: Using Node.js (if installed)
```bash
npx http-server -p 8000
```
Then open: `http://localhost:8000/login.html`

### Option C: Using VS Code Live Server Extension
1. Install "Live Server" extension in VS Code
2. Right-click on `login.html`
3. Select "Open with Live Server"

## First Time Setup

1. **Start with the login page**: Open `login.html`
2. **Create an account**: Click "Sign up" and create your account
3. **Sign in**: Use your credentials to log in
4. **Access the main app**: After login, you'll be redirected to `index.html`

## Important Notes

- Make sure your Supabase credentials are correctly set in:
  - `login.js` (line 2-3)
  - `script.js` (line 1-2)
  
- The app uses Supabase Authentication, so you need:
  - An active Supabase project
  - Authentication enabled in your Supabase dashboard
  - Email/Password authentication provider enabled

## Troubleshooting

- **Can't log in?** Check your Supabase project settings and ensure email/password auth is enabled
- **Redirect issues?** Make sure both `login.html` and `index.html` are in the same folder
- **Styling not working?** Ensure `login.css` and `style.css` are in the same directory

