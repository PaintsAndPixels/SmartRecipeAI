import { useState, useEffect, useRef } from "react";
import "./index.css";
import { SAMPLE_RECIPES, SUBSTITUTIONS } from "./data/recipes";
import RecipeCard from "./components/RecipeCard";
import RecipeModal from "./components/RecipeModal";
import GroceryModal from "./components/GroceryModal";

// ─── Smart filter / ranking ────────────────────────────────────────────────
function smartFilter(query, filters) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let pool = SAMPLE_RECIPES;

  if (filters.vegOnly)      pool = pool.filter((r) => r.isVeg);
  if (filters.maxTime)      pool = pool.filter((r) => r.time <= parseInt(filters.maxTime));
  if (filters.maxCalories)  pool = pool.filter((r) => r.calories <= parseInt(filters.maxCalories));
  if (!words.length)        return pool;

  return pool
    .map((r) => {
      const text = `${r.name} ${r.ingredients.join(" ")} ${r.category}`.toLowerCase();
      const score = words.reduce((acc, w) => acc + (text.includes(w) ? 1 : 0), 0);
      return { ...r, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

// ─── App ───────────────────────────────────────────────────────────────────
export default function App() {
  const [query,        setQuery]        = useState("");
  const [filters,      setFilters]      = useState({ vegOnly: false, maxTime: "", maxCalories: "" });
  const [results,      setResults]      = useState(SAMPLE_RECIPES);
  const [favorites,    setFavorites]    = useState([]);
  const [selected,     setSelected]     = useState(null);
  const [activeTab,    setActiveTab]    = useState("home");
  const [aiChat,       setAiChat]       = useState([]);
  const [aiInput,      setAiInput]      = useState("");
  const [aiLoading,    setAiLoading]    = useState(false);
  const [searchLoading,setSearchLoading]= useState(false);
  const [groceryList,  setGroceryList]  = useState([]);
  const [showGrocery,  setShowGrocery]  = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiChat]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSearch = () => {
    setSearchLoading(true);
    setTimeout(() => { setResults(smartFilter(query, filters)); setSearchLoading(false); }, 300);
  };

  const applyFilter = (newFilters) => {
    setFilters(newFilters);
    setResults(smartFilter(query, newFilters));
  };

  const toggleFavorite = (id) =>
    setFavorites((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);

  const generateGrocery = () => {
    const favRecipes = SAMPLE_RECIPES.filter((r) => favorites.includes(r.id));
    setGroceryList([...new Set(favRecipes.flatMap((r) => r.ingredients))]);
    setShowGrocery(true);
  };

  const sendAiMessage = async () => {
    if (!aiInput.trim()) return;
    const userMsg = { role: "user", content: aiInput };
    const newChat = [...aiChat, userMsg];
    setAiChat(newChat);
    setAiInput("");
    setAiLoading(true);

    try {
      const recipeContext = SAMPLE_RECIPES.map(
        (r) =>
          `${r.name} (${r.category}, ${r.time}min, ${r.calories}cal, ${r.isVeg ? "veg" : "non-veg"}): ${r.ingredients.join(", ")}`
      ).join("\n");

      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are a friendly and knowledgeable recipe assistant. Help users find recipes, suggest ingredients, explain cooking techniques, and give substitution ideas. Be concise, warm, and helpful.\n\nAvailable recipes:\n${recipeContext}`,
          messages: newChat.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await resp.json();
      const text = data.content?.find((b) => b.type === "text")?.text || "Sorry, I couldn't get a response.";
      setAiChat((prev) => [...prev, { role: "assistant", content: text }]);
    } catch {
      setAiChat((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again!" }]);
    }
    setAiLoading(false);
  };

  const handleAskAI = (recipeName) => {
    setActiveTab("assistant");
    setAiInput(`Tell me more about cooking ${recipeName}`);
    setSelected(null);
  };

  const favRecipes = SAMPLE_RECIPES.filter((r) => favorites.includes(r.id));

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", color: "#f0ebe3", fontFamily: "'Georgia', 'Times New Roman', serif" }}>

      {/* ── NAV ── */}
      <nav style={{
        borderBottom: "1px solid #1e1e1e",
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(13,13,13,0.95)",
        backdropFilter: "blur(10px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 28 }}>🍽️</span>
          <span className="playfair" style={{ fontSize: 22, fontWeight: 700, letterSpacing: 0.5 }}>
            Mise en Place
          </span>
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          {[
            { key: "home",      label: "Home" },
            { key: "search",    label: "Discover" },
            { key: "favorites", label: `Saved (${favorites.length})` },
            { key: "assistant", label: "AI Chef" },
          ].map(({ key, label }) => (
            <button key={key}
              className={`nav-item ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
              style={{
                background: "none", border: "none",
                color: activeTab === key ? "#c8a96e" : "#888",
                fontSize: 14, padding: "4px 0",
                fontWeight: activeTab === key ? 600 : 400,
                letterSpacing: 0.5,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── HOME ── */}
      {activeTab === "home" && (
        <div>
          {/* Hero */}
          <div style={{
            padding: "80px 40px",
            textAlign: "center",
            background: "radial-gradient(ellipse at 50% 0%, rgba(200,169,110,0.08) 0%, transparent 70%)",
            borderBottom: "1px solid #1e1e1e",
          }}>
            <div className="fade-up">
              <p className="dmsans" style={{ color: "#c8a96e", fontSize: 12, letterSpacing: 4, textTransform: "uppercase", marginBottom: 20 }}>
                Smart Recipe Intelligence
              </p>
              <h1 className="playfair" style={{ fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 20 }}>
                What's in your<br /><em style={{ color: "#c8a96e" }}>kitchen today?</em>
              </h1>
              <p className="dmsans" style={{ color: "#888", fontSize: 16, maxWidth: 480, margin: "0 auto 40px", lineHeight: 1.7 }}>
                Enter your ingredients and let our intelligent system recommend the perfect recipes — from simple weeknight meals to impressive dinner party dishes.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button className="btn-gold dmsans" style={{ padding: "14px 32px", borderRadius: 8, fontSize: 15 }}
                  onClick={() => setActiveTab("search")}>
                  Find Recipes →
                </button>
                <button className="btn-outline dmsans" style={{ padding: "14px 32px", borderRadius: 8, fontSize: 15 }}
                  onClick={() => setActiveTab("assistant")}>
                  Ask AI Chef
                </button>
              </div>
            </div>
          </div>

          {/* Featured grid */}
          <div style={{ padding: "60px 40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 32 }}>
              <h2 className="playfair" style={{ fontSize: 28, fontWeight: 700 }}>Featured Recipes</h2>
              <button className="dmsans" onClick={() => setActiveTab("search")}
                style={{ background: "none", border: "none", color: "#c8a96e", cursor: "pointer", fontSize: 14 }}>
                View all →
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {SAMPLE_RECIPES.slice(0, 6).map((r, i) => (
                <RecipeCard key={r.id} recipe={r} isFav={favorites.includes(r.id)}
                  onToggleFav={() => toggleFavorite(r.id)}
                  onSelect={() => setSelected(r)}
                  style={{ animationDelay: `${i * 0.08}s` }} />
              ))}
            </div>
          </div>

          {/* Stats bar */}
          <div style={{
            borderTop: "1px solid #1e1e1e", borderBottom: "1px solid #1e1e1e",
            padding: "40px", display: "flex", justifyContent: "center", gap: 60,
            background: "#0a0a0a",
          }}>
            {[["12+", "Recipes"], ["5", "Cuisines"], ["AI", "Powered"], ["Smart", "Search"]].map(([n, l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div className="playfair" style={{ fontSize: 32, fontWeight: 900, color: "#c8a96e" }}>{n}</div>
                <div className="dmsans" style={{ fontSize: 12, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SEARCH / DISCOVER ── */}
      {activeTab === "search" && (
        <div style={{ padding: "40px" }}>
          <h2 className="playfair" style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Discover Recipes</h2>
          <p className="dmsans" style={{ color: "#888", marginBottom: 32, fontSize: 14 }}>
            Enter ingredients you have — our smart engine ranks the best matches.
          </p>

          {/* Search bar */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <input className="input-dark" value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="e.g. paneer, tomato, onion..."
              style={{ flex: 1, minWidth: 260, padding: "14px 18px", borderRadius: 8, fontSize: 15 }}
            />
            <button className="btn-gold" onClick={handleSearch}
              style={{ padding: "14px 28px", borderRadius: 8, fontSize: 15, minWidth: 120 }}>
              {searchLoading ? "Searching…" : "Search"}
            </button>
            <button className="btn-outline" onClick={() => { setQuery(""); setResults(smartFilter("", filters)); }}
              style={{ padding: "14px 18px", borderRadius: 8, fontSize: 14 }}>
              Clear
            </button>
          </div>

          {/* Filter row */}
          <div style={{ display: "flex", gap: 12, marginBottom: 32, alignItems: "center", flexWrap: "wrap" }}>
            <button className={`pill-toggle ${filters.vegOnly ? "active" : ""}`}
              onClick={() => applyFilter({ ...filters, vegOnly: !filters.vegOnly })}>
              🌿 Veg Only
            </button>
            <select className="input-dark" value={filters.maxTime}
              onChange={(e) => applyFilter({ ...filters, maxTime: e.target.value })}
              style={{ padding: "8px 14px", borderRadius: 6, fontSize: 13 }}>
              <option value="">⏱ Any time</option>
              <option value="15">Under 15 min</option>
              <option value="30">Under 30 min</option>
              <option value="45">Under 45 min</option>
              <option value="60">Under 60 min</option>
            </select>
            <select className="input-dark" value={filters.maxCalories}
              onChange={(e) => applyFilter({ ...filters, maxCalories: e.target.value })}
              style={{ padding: "8px 14px", borderRadius: 6, fontSize: 13 }}>
              <option value="">🔥 Any calories</option>
              <option value="200">Under 200 cal</option>
              <option value="350">Under 350 cal</option>
              <option value="500">Under 500 cal</option>
            </select>
            <span className="dmsans" style={{ color: "#666", fontSize: 13, marginLeft: "auto" }}>
              {results.length} result{results.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Substitution hints */}
          {query && Object.keys(SUBSTITUTIONS).some((k) => query.toLowerCase().includes(k)) && (
            <div style={{
              background: "rgba(200,169,110,0.08)", border: "1px solid rgba(200,169,110,0.2)",
              borderRadius: 10, padding: "16px 20px", marginBottom: 24,
            }}>
              <p className="dmsans" style={{ fontSize: 13, color: "#c8a96e", marginBottom: 8, fontWeight: 600 }}>
                💡 Ingredient Substitutions
              </p>
              {Object.entries(SUBSTITUTIONS)
                .filter(([k]) => query.toLowerCase().includes(k))
                .map(([k, v]) => (
                  <p key={k} className="dmsans" style={{ fontSize: 13, color: "#aaa" }}>
                    No <strong style={{ color: "#f0ebe3" }}>{k}</strong>? Try: {v.join(", ")}
                  </p>
                ))}
            </div>
          )}

          {/* Results */}
          {searchLoading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="shimmer" style={{ height: 220, borderRadius: 12 }} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <p className="playfair" style={{ fontSize: 20, marginBottom: 8 }}>No matching recipes</p>
              <p className="dmsans" style={{ color: "#666", fontSize: 14 }}>Try different ingredients or remove some filters</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {results.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} isFav={favorites.includes(r.id)}
                  onToggleFav={() => toggleFavorite(r.id)}
                  onSelect={() => setSelected(r)}
                  style={{ animationDelay: `${i * 0.05}s` }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── FAVORITES ── */}
      {activeTab === "favorites" && (
        <div style={{ padding: "40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
            <div>
              <h2 className="playfair" style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Saved Recipes</h2>
              <p className="dmsans" style={{ color: "#888", fontSize: 14 }}>Your personal collection of favourites</p>
            </div>
            {favorites.length > 0 && (
              <button className="btn-gold" onClick={generateGrocery}
                style={{ padding: "12px 22px", borderRadius: 8, fontSize: 14 }}>
                🛒 Grocery List
              </button>
            )}
          </div>

          {favRecipes.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>❤️</div>
              <p className="playfair" style={{ fontSize: 22, marginBottom: 10 }}>No saved recipes yet</p>
              <p className="dmsans" style={{ color: "#666", fontSize: 14, marginBottom: 24 }}>
                Browse recipes and tap the heart to save them here
              </p>
              <button className="btn-gold" onClick={() => setActiveTab("search")}
                style={{ padding: "12px 28px", borderRadius: 8, fontSize: 15 }}>
                Browse Recipes
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {favRecipes.map((r) => (
                <RecipeCard key={r.id} recipe={r} isFav={true}
                  onToggleFav={() => toggleFavorite(r.id)}
                  onSelect={() => setSelected(r)} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── AI ASSISTANT ── */}
      {activeTab === "assistant" && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 65px)" }}>
          <div style={{ padding: "32px 40px 20px", borderBottom: "1px solid #1e1e1e" }}>
            <h2 className="playfair" style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>AI Chef Assistant</h2>
            <p className="dmsans" style={{ color: "#888", fontSize: 14 }}>
              Ask about recipes, substitutions, techniques, or what to cook with specific ingredients.
            </p>
          </div>

          {/* Suggestion chips */}
          {aiChat.length === 0 && (
            <div style={{ padding: "24px 40px", display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[
                "What can I cook with paneer and tomatoes?",
                "Quick 20-minute dinner ideas",
                "Substitute for butter in baking",
                "How do I make dal tadka?",
              ].map((s) => (
                <button key={s} className="pill-toggle dmsans" onClick={() => setAiInput(s)}
                  style={{ fontSize: 13, padding: "8px 14px" }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Chat messages */}
          <div style={{
            flex: 1, overflow: "auto", padding: "20px 40px",
            display: "flex", flexDirection: "column", gap: 14,
          }}>
            {aiChat.map((m, i) => (
              <div key={i} className={m.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
                {m.content}
              </div>
            ))}
            {aiLoading && (
              <div className="chat-bubble-ai" style={{ color: "#c8a96e" }}>
                <span className="dot-pulse">Thinking</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input bar */}
          <div style={{
            padding: "20px 40px", borderTop: "1px solid #1e1e1e",
            display: "flex", gap: 12, background: "rgba(13,13,13,0.98)",
          }}>
            <input className="input-dark" value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !aiLoading && sendAiMessage()}
              placeholder="Ask anything about cooking..."
              style={{ flex: 1, padding: "14px 18px", borderRadius: 8, fontSize: 15 }}
            />
            <button className="btn-gold" onClick={sendAiMessage} disabled={aiLoading}
              style={{ padding: "14px 24px", borderRadius: 8, fontSize: 15, opacity: aiLoading ? 0.6 : 1 }}>
              {aiLoading ? "…" : "Send →"}
            </button>
          </div>
        </div>
      )}

      {/* ── MODALS ── */}
      {selected && (
        <RecipeModal
          recipe={selected}
          isFav={favorites.includes(selected.id)}
          onToggleFav={toggleFavorite}
          onClose={() => setSelected(null)}
          onAskAI={handleAskAI}
        />
      )}

      {showGrocery && (
        <GroceryModal
          groceryList={groceryList}
          favCount={favRecipes.length}
          onClose={() => setShowGrocery(false)}
        />
      )}
    </div>
  );
}
