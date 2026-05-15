export default function RecipeCard({ recipe, isFav, onToggleFav, onSelect, style: extraStyle }) {
  return (
    <div
      className="card-hover fade-up"
      style={{
        background: "#141414",
        border: "1px solid #1e1e1e",
        borderRadius: 12,
        overflow: "hidden",
        ...extraStyle,
      }}
    >
      {/* Thumbnail */}
      <div
        onClick={onSelect}
        style={{
          height: 140,
          background: "linear-gradient(135deg, #1a1a1a 0%, #222218 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 64,
          cursor: "pointer",
          position: "relative",
        }}
      >
        {recipe.image}
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            background: "rgba(0,0,0,0.7)",
            borderRadius: 6,
            padding: "3px 8px",
            display: "flex",
            alignItems: "center",
            gap: 3,
          }}
        >
          <span style={{ color: "#c8a96e", fontSize: 11 }}>★</span>
          <span className="dmsans" style={{ fontSize: 11, color: "#d5cfc7" }}>
            {recipe.rating}
          </span>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <h3
            className="playfair"
            onClick={onSelect}
            style={{ fontSize: 17, fontWeight: 700, cursor: "pointer", lineHeight: 1.3 }}
          >
            {recipe.name}
          </h3>
          <button
            onClick={onToggleFav}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 18,
              marginLeft: 8,
              flexShrink: 0,
            }}
          >
            {isFav ? "❤️" : "🤍"}
          </button>
        </div>

        {/* Tags */}
        <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
          <span
            className="tag"
            style={{
              background: "rgba(200,169,110,0.12)",
              color: "#c8a96e",
              fontSize: 10,
              padding: "2px 8px",
            }}
          >
            {recipe.category}
          </span>
          {recipe.isVeg && (
            <span
              className="tag"
              style={{
                background: "rgba(90,180,90,0.12)",
                color: "#5ab45a",
                fontSize: 10,
                padding: "2px 8px",
              }}
            >
              Veg
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="dmsans" style={{ display: "flex", gap: 16, fontSize: 12, color: "#666" }}>
          <span>⏱ {recipe.time} min</span>
          <span>🔥 {recipe.calories} cal</span>
        </div>

        {/* Ingredient preview */}
        <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 4 }}>
          {recipe.ingredients.slice(0, 4).map((ing) => (
            <span
              key={ing}
              className="dmsans"
              style={{
                fontSize: 10,
                color: "#555",
                background: "#1a1a1a",
                padding: "2px 7px",
                borderRadius: 4,
                border: "1px solid #242424",
              }}
            >
              {ing}
            </span>
          ))}
          {recipe.ingredients.length > 4 && (
            <span className="dmsans" style={{ fontSize: 10, color: "#444" }}>
              +{recipe.ingredients.length - 4} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
