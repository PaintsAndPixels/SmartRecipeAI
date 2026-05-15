# 🍽️ Mise en Place — Smart Recipe Recommender

A smart, AI-powered recipe recommender website built with **React + Vite**. Find recipes by ingredients, apply filters, save favourites, generate grocery lists, and chat with an AI chef assistant powered by Claude.

---

## ✨ Features

| Feature | Description |
|---|---|
|  **Smart Search** | Keyword-scoring algorithm ranks recipes by how many of your ingredients match |
|  **Filters** | Filter by Vegetarian, Max Time, and Max Calories |
|  **Substitutions** | Auto-suggests ingredient alternatives as you type |
|  **Favourites** | Save recipes to a personal collection |
|  **Grocery List** | Generates a combined ingredient list from all saved recipes |
|  **AI Chef** | Live chat with Claude AI for cooking advice, substitutions, and techniques |
|  **Recipe Detail** | Step-by-step instructions, nutritional info, and ratings |

---


##  Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/recipe-recommender.git
cd recipe-recommender
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for production
```bash
npm run build
```

---

##  AI Chat Feature

The AI Chef uses the **Anthropic Claude API** (`claude-sonnet-4-20250514`).  
The API key is handled server-side when deployed on **Vercel** or **Netlify** — you do **not** need to add one for local development if using the Claude.ai embedded version.

If running standalone, create a `.env` file:
```env
VITE_ANTHROPIC_API_KEY=your_api_key_here
```
And update the fetch headers in `App.jsx`:
```js
headers: {
  "Content-Type": "application/json",
  "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
  "anthropic-version": "2023-06-01",
}
```

---

##  Deployment

### Vercel (recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Drag and drop the `dist/` folder to netlify.com/drop
```

---

##  Tech Stack

- **React 18** — UI framework
- **Vite 5** — Build tool
- **Anthropic Claude API** — AI chef chat
- **CSS-in-JS + index.css** — Styling (no extra CSS framework needed)
- **Google Fonts** — Playfair Display + DM Sans

---

##  Pages

| Page | Route | Description |
|---|---|---|
| Home | `/` → Home tab | Hero + featured recipes |
| Discover | Search tab | Search bar + filters + ranked results |
| Saved | Favorites tab | Saved recipes + grocery list generator |
| AI Chef | Assistant tab | Live chat with Claude AI |

---

##  License

MIT — free to use, modify, and distribute.
