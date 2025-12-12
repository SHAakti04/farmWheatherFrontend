import React, { useState } from 'react';

export default function SearchForm({ onSearch, history = [] }) {
  const [q, setQ] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!q) return;
    onSearch(q);
  }

  return (
    <div className="searchBox">
      <form onSubmit={submit}>
        <input
          placeholder="Enter location (city, district, or 'City, Country')"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <button type="submit">Get Weather</button>
      </form>

      {history && history.length > 0 && (
        <div className="history">
          <h4>Last searches:</h4>
          <ul>
            {history.map(h => (
              <li key={h._id}>{h.location}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
