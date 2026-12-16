import { useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { isNgoRecord } from "../api";
import NgoContext from "../context/NgoContext";
import useApiData from "../hooks/useApiData";
import "./Ngos.css";

function Ngos() {
  const { setSelectedNgo } = useContext(NgoContext);
  const { data, loading, error, retry } = useApiData("/ngos");
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [sort, setSort] = useState("asc");
  const searchInput = useRef(null);

  function clearFilters() {
    setSearch("");
    setCity("");
    setSort("asc");
    searchInput.current.focus();
  }

  const ngos = Array.isArray(data) ? data.filter(isNgoRecord) : [];
  const cities = [...new Set(ngos.map((ngo) => ngo.location))].sort();
  const searchName = search.trim().toLowerCase();
  const visibleNgos = ngos.filter((ngo) => (
    ngo.name.toLowerCase().includes(searchName) && (!city || ngo.location === city)
  ));
  visibleNgos.sort((first, second) => sort === "asc"
    ? first.name.localeCompare(second.name)
    : second.name.localeCompare(first.name));

  const failed = error || (!loading && !Array.isArray(data));

  return (
    <main className="ngos-page">
      <div className="ngos-main">
        <section className="ngos-heading">
          <span className="ngos-badge">Food Relief Network</span>
          <h1>Meet Our <span>Partner NGOs</span></h1>
          <p>Organizations coordinating rescued food and serving local communities.</p>
        </section>

        {loading && <p className="ngos-status" role="status">Loading NGOs...</p>}
        {failed && (
          <div className="ngos-error">
            <p role="alert">Unable to load NGOs.</p>
            <button className="ngos-action" type="button" onClick={retry}>Retry</button>
          </div>
        )}

        {!loading && !failed && (
          <>
            {ngos.length > 0 && (
              <div className="ngos-filters">
                <label>
                  Search NGOs
                  <input
                    ref={searchInput}
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Enter an NGO name"
                  />
                </label>
                <label>
                  City
                  <select value={city} onChange={(event) => setCity(event.target.value)}>
                    <option value="">All cities</option>
                    {cities.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
                <label>
                  Sort by name
                  <select value={sort} onChange={(event) => setSort(event.target.value)}>
                    <option value="asc">A to Z</option>
                    <option value="desc">Z to A</option>
                  </select>
                </label>
                <button type="button" className="ngos-action" onClick={clearFilters}>Clear Filters</button>
              </div>
            )}

            {visibleNgos.length === 0 ? (
              <p className="ngos-status" role="status">
                {ngos.length === 0 ? "No NGOs are available right now." : "No NGOs match your search and filter."}
              </p>
            ) : (
              <section className="ngos-grid" aria-label="Partner NGO list">
                {visibleNgos.map((ngo) => (
                  <article className="ngos-card" key={ngo.id}>
                    <span className="ngo-focus">{ngo.focus}</span>
                    <h2>{ngo.name}</h2>
                    <p><strong>Location:</strong> {ngo.location}</p>
                    <p><strong>Active Centers:</strong> {ngo.centers}</p>
                    <div className="ngos-actions">
                      <Link className="ngo-select-link" to={"/ngos/" + ngo.id}>View details</Link>
                      <Link className="ngo-select-link" to="/donate" onClick={() => setSelectedNgo(ngo)}>Choose this NGO</Link>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}

        <section className="ngos-cta">
          <div>
            <h2>Support local communities</h2>
            <p>Share surplus food and help our NGO partners serve more people.</p>
          </div>
          <Link to="/donate" className="ngos-button">Donate Food</Link>
        </section>
      </div>
    </main>
  );
}

export default Ngos;
