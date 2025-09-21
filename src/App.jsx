import React, { useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./App.css";

export default function App() {
  const [search, setSearch] = useState("");
  const [emojiList, setEmojiList] = useState([]);
  const [results, setResults] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Replace with secure key management in production
  const API_KEY = "3b4db9d5f7353bda3ef39c7ff6d7c1961323ab9e";

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://emoji-api.com/emojis?access_key=${API_KEY}`);
        const data = await res.json();
        if (!cancelled) setEmojiList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching emojis:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const terms = useMemo(
    () =>
      search
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0),
    [search]
  );

  const handleChange = (e) => setSearch(e.target.value);

  const findMatches = (allEmojis, searchTerms) => {
    if (!searchTerms.length) return [];
    const byTerm = searchTerms.map((term) =>
      allEmojis.filter((e) => {
        const slug = (e.slug || "").toLowerCase();
        const unicodeName = (e.unicodeName || "").toLowerCase();
        const character = (e.character || "").toLowerCase();
        return slug.includes(term) || unicodeName.includes(term) || character.includes(term);
      })
    );
    const flat = byTerm.flat();
    const seen = new Set();
    const deduped = [];
    for (const item of flat) {
      const key = item.codePoint || item.slug || item.character;
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
    }
    return deduped;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!terms.length) return;
    const matched = findMatches(emojiList, terms);
    if (matched.length === 0) {
      alert("No matching emoji found 😢");
      return;
    }
    setResults(matched);
    setCurrentIndex(0);
    setShowModal(true);
  };

  const nextEmoji = () => {
    if (results.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % results.length);
  };

  const prevEmoji = () => {
    if (results.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? results.length - 1 : prev - 1));
  };

  const closeModal = () => setShowModal(false);

  return (
    <div className="min-vh-100 d-flex flex-column align-items-center py-5 pastel-bg">
      <div className="container" style={{ maxWidth: 780 }}>
        <div className="text-center mb-4">
          <h1 className="display-6 fw-semibold text-primary pastel-title animate-fade-down">
            🔍 Emoji Search
          </h1>
          <p className="text-secondary-emphasis small mb-0">
            Search single or multiple terms, e.g., “smile, happy” [character/slug/unicodeName]. [10][4]
          </p>
        </div>

        <form onSubmit={handleSubmit} className="d-flex gap-2 mb-4 animate-fade-up">
          <input
            type="text"
            className="form-control form-control-lg pastel-input"
            placeholder='Try: "smile" or "smile, happy"'
            value={search}
            onChange={handleChange}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-lg btn-pastel-primary shadow-sm pastel-bounce"
            disabled={loading || !emojiList.length}
          >
            {loading ? "Loading…" : "Search"}
          </button>
        </form>

        {/* Modal-like overlay (custom) */}
        {showModal && results.length > 0 && (
          <div className="pastel-backdrop" onClick={closeModal} role="presentation">
            <div
              className="pastel-modal animate-zoom-in"
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                aria-label="Close"
                onClick={closeModal}
                className="btn pastel-close btn-light btn-sm rounded-circle shadow-sm"
              >
                ×
              </button>

              <div className="card border-0 pastel-card shadow-lg">
                <div className="card-body text-center">
                  <div className="display-2 lh-1 mb-2 pastel-emoji-pop">
                    {results[currentIndex]?.character}
                  </div>
                  <div className="fs-6 fw-semibold text-primary-emphasis">
                    {results[currentIndex]?.slug || results[currentIndex]?.unicodeName}
                  </div>
                  <div className="text-secondary small mt-1">
                    {currentIndex + 1} / {results.length}
                  </div>

                  {results.length > 1 && (
                    <div className="d-flex justify-content-center gap-2 mt-3">
                      <button
                        onClick={prevEmoji}
                        className="btn btn-outline-pastel-primary px-3 pastel-press"
                      >
                        ⬅ Prev
                      </button>
                      <button
                        onClick={nextEmoji}
                        className="btn btn-pastel-primary px-3 shadow-sm pastel-press"
                      >
                        Next ➡
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {results.length > 3 && (
                <div className="mt-3 text-center small text-secondary-emphasis">
                  Tip: Use more specific terms to narrow results. [10]
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
