export default function GroceryModal({ groceryList, favCount, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: 440 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: "28px 32px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <h2 className="playfair" style={{ fontSize: 24 }}>
              🛒 Grocery List
            </h2>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "#888",
                cursor: "pointer",
                fontSize: 20,
              }}
            >
              ×
            </button>
          </div>

          <p className="dmsans" style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>
            All ingredients from your {favCount} saved recipe{favCount !== 1 ? "s" : ""}:
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {groceryList.map((item) => (
              <span
                key={item}
                className="tag dmsans"
                style={{
                  background: "#1e1e1e",
                  border: "1px solid #2e2e2e",
                  color: "#d5cfc7",
                  padding: "7px 14px",
                  fontSize: 13,
                }}
              >
                {item}
              </span>
            ))}
          </div>

          <button
            className="btn-gold"
            onClick={onClose}
            style={{ width: "100%", padding: "13px", borderRadius: 8, marginTop: 24, fontSize: 15 }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
