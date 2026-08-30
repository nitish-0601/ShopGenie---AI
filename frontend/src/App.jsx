import { useState } from "react";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchProducts = async (searchQuery = query) => {
  if (!searchQuery.trim()) return;

  setQuery(searchQuery);
  setLoading(true);

  try {
    console.log("1. Search started");

    const response = await fetch("/api/ai-search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: searchQuery,
      }),
    });

    console.log("2. Response received");
    console.log("Status:", response.status);

    const data = await response.json();

    console.log("3. Data received:", data);

    setProducts(data.products || []);

  } catch (error) {
    console.error("4. ERROR:", error);
    alert(error.message);

  } finally {
    console.log("5. Search finished");
    setLoading(false);
  }
};

  const handleSubmit = (e) => {
    e.preventDefault();
    searchProducts();
  };

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          🛒 <span>ShopGenie</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#how">How It Works</a>
          <a href="#about">About</a>
        </div>
      </nav>

      {/* Hero */}
      <main className="hero" id="home">

        <div className="badge">
          ✨ AI-Powered Shopping Assistant
        </div>

        <h1>
          Shop Smarter with
          <span> ShopGenie AI</span>
        </h1>

        <p className="subtitle">
          Tell us what you're looking for. ShopGenie understands your needs,
          compares products, and recommends the best options for you.
        </p>

        {/* Search */}
        <form className="search-box" onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Example: Laptop under ₹60,000 for coding..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "🔍 Find Products"}
          </button>

        </form>

        {/* Examples */}
        <div className="examples">

          <span>Try:</span>

          <button
            type="button"
            onClick={() =>
              searchProducts("Best phone under ₹25,000")
            }
            disabled={loading}
          >
            📱 Phone under ₹25K
          </button>

          <button
            type="button"
            onClick={() =>
              searchProducts("Laptop under ₹60,000 for coding")
            }
            disabled={loading}
          >
            💻 Laptop for coding
          </button>

          <button
            type="button"
            onClick={() =>
              searchProducts("Wireless earbuds under ₹3,000")
            }
            disabled={loading}
          >
            🎧 Earbuds under ₹3K
          </button>

        </div>

      </main>

      {/* Results */}
      {products.length > 0 && (

        <section className="results">

          <h2>✨ Recommended Products</h2>

          <p className="section-description">
            ShopGenie found these products for you.
          </p>

          <div className="product-grid">

            {products.map((product) => (

              <div
                className="product-card"
                key={product.id}
              >

                <div className="product-image">
                  {product.emoji}
                </div>

                <div className="product-info">

                  <span className="category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <div className="rating">
                    ⭐ {product.rating}
                  </div>

                  <div className="price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </div>

                  <p>
                    {product.description}
                  </p>

                  <button
                    type="button"
                    className="compare-btn"
                  >
                    ⚖️ Compare
                  </button>

                </div>

              </div>

            ))}

          </div>

        </section>

      )}

      {/* Features */}
      <section className="features" id="how">

        <h2>How ShopGenie Helps You</h2>

        <p className="section-description">
          One AI assistant for your entire shopping journey.
        </p>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">🧠</div>

            <h3>Understands You</h3>

            <p>
              Understands your requirements through natural language.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔎</div>

            <h3>Finds Products</h3>

            <p>
              Searches and filters products according to your preferences.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚖️</div>

            <h3>Compares Options</h3>

            <p>
              Compares price, ratings, features, and specifications.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎯</div>

            <h3>Recommends Best</h3>

            <p>
              Gives personalized recommendations with clear explanations.
            </p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer id="about">

        <h3>🛒 ShopGenie AI</h3>

        <p>
          Making online shopping smarter, simpler, and faster.
        </p>

        <p className="copyright">
          © 2026 ShopGenie AI
        </p>

      </footer>

    </div>
  );
}

export default App;
