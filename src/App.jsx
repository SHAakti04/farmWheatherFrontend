import React, { useState, useEffect } from 'react';
import SearchForm from './components/SearchForm';
import WeatherCard from './components/WeatherCard';
import AdvisoryBox from './components/AdvisoryBox';
import { fetchWeather, fetchSearches } from './api';


export default function App() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);

  async function handleSearch(q) {
    try {
      const res = await fetchWeather(q);
      setData(res);
      const searches = await fetchSearches();
      setHistory(searches);
    } catch (err) {
      alert('Error fetching weather: ' + (err.response?.data?.message || err.message));
    }
  }

  useEffect(() => {
    // load saved searches on mount
    fetchSearches().then(setHistory).catch(()=>{});
  }, []);

  return (
    <div className="app">
      <header>
        <h1>Weather Farm — Advisory Tool</h1>
        <p>Enter a location to get weather and farmer-friendly advisories.</p>
      </header>

      <main>
        <SearchForm onSearch={handleSearch} history={history} />
        {data && (
          <>
            <div className="grid">
              <WeatherCard data={data} />
              <AdvisoryBox advisories={data.advisories} aggregates={data.aggregates} locationName={data.location} />

            </div>
          </>
        )}
      </main>

      <footer>
        <small>Built for Web Developer Intern Assignment — OpenWeatherMap (free)</small>
      </footer>
    </div>
  );
}
