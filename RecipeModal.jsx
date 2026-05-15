export default function RecipeModal({ recipe, isFav, onToggleFav, onClose, onAskAI }) {
  if (!recipe) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header image */}
        <div
          style={{
            height: 180,
            background: "linear-gradient(135deg, #1a1a1a 0%, #252520 100%)",
            borderRadius: "16px 16px 0 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 80,
            position: "relative",
          }}
        >
          {recipe.image}
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              background: "rgba(0,0,0,0.6)",
              border: "none",
              color: "#f0ebe3",
              width: 36,
              height: 36,
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: 18,
            }}
          >
            ×
          </button>
          <button
            onClick={() => onToggleFav(recipe.id)}
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              background: "rgba(0,0,0,0.6)",
              border: "none",
              width: 36,
              height: 36,
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: 18,
            }}
          >
            {isFav ? "❤️" : "🤍"}
          </button>
        </div>

        <div style={{ padding: "28px 32px" }}>
          {/* Title row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 16,
            }}
          >
            <div>
              <h2
                className="playfair"
                style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}
              >
                {recipe.name}
              </h2>
              <span
                className="tag"
                style={{ background: "rgba(200,169,110,0.15)", color: "#c8a96e" }}
              >
                {recipe.category}
              </span>
              {recipe.isVeg && (
                <span
                  className="tag"
                  style={{
                    background: "rgba(90,180,90,0.15)",
                    color: "#5ab45a",
                    marginLeft: 6,
                  }}
                >
                  Vegetarian
                </span>
              )}
            </div>
            <div className="dmsans" style={{ fontSize: 13, color: "#888", textAlign: "right" }}>
              <div style={{ color: "#c8a96e" }}>{"★".repeat(Math.round(recipe.rating))} {recipe.rating}</div>
            </div>
          </div>

          {/* Stats */}
          <div
            style={{
              display: "flex",
              gap: 24,
              marginBottom: 24,
              padding: "16px 0",
              borderTop: "1px solid #1e1e1e",
              borderBottom: "1px solid #1e1e1e",
            }}
          >
            {[
              ["⏱", recipe.time + " min"],
              ["🔥", recipe.calories + " cal"],
            ].map(([icon, val]) => (
              <div key={val} className="dmsans" style={{ fontSize: 13, color: "#aaa" }}>
                {icon} <strong style={{ color: "#f0ebe3" }}>{val}</strong>
              </div>
            ))}
          </div>

          {/* Ingredients */}
          <div style={{ marginBottom: 24 }}>
            <h3 className="playfair" style={{ fontSize: 18, marginBottom: 12 }}>
              Ingredients
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {recipe.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="tag dmsans"
                  style={{
                    background: "#1a1a1a",
                    color: "#bbb",
                    border: "1px solid #2a2a2a",
                    padding: "5px 12px",
                    fontSize: 12,
                  }}
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div style={{ marginBottom: 24 }}>
            <h3 className="playfair" style={{ fontSize: 18, marginBottom: 12 }}>
              Steps
            </h3>
            <ol style={{ paddingLeft: 0, listStyle: "none" }}>
              {recipe.steps.map((step, i) => (
                <li
                  key={i}
                  className="dmsans"
                  style={{
                    display: "flex",
                    gap: 14,
                    marginBottom: 12,
                    padding: "12px 16px",
                    background: "#1a1a1a",
                    borderRadius: 8,
                    fontSize: 14,
                    color: "#ccc",
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: "#c8a96e", fontWeight: 700, minWidth: 20 }}>
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* CTA */}
          <button
            className="btn-gold"
            onClick={() => onAskAI(recipe.name)}
            style={{ width: "100%", padding: "14px", borderRadius: 8, fontSize: 15 }}
          >
            Ask AI Chef about this recipe →
          </button>
        </div>
      </div>
    </div>
  );
}
