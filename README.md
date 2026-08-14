# Ask Osho - Vercel + Tavily

## Deployment

1. Upload this project to a GitHub repository.
2. Import the repository into Vercel.
3. In Vercel Project Settings -> Environment Variables, add:

`TAVILY_API_KEY` = your NEW Tavily API key

4. Deploy.

The frontend and API are same-origin, so `public/script.js` calls `/api/ask`.

## Test

After deployment:

- `/` -> frontend
- `/api/health` -> API health
- POST `/api/ask` -> Tavily-backed search

## Security

Never commit `.env` or expose the Tavily key in browser JavaScript.

The Tavily key previously pasted into chat should be revoked and replaced.
