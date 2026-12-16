import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdTimer, MdPhone, MdLocationOn } from "react-icons/md";
import useApiData from "../hooks/useApiData";
import { toggleInterest } from "../store/campaignSlice";
import "./Campaigns.css";

const PAGE_SIZE = 3;

function Campaigns() {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useApiData("/campaigns");
  const campaigns = Array.isArray(data) ? data : [];
  const dispatch = useDispatch();
  const interested = useSelector((state) => state.campaigns.interested);

  const locations = useMemo(
    () => [...new Set(campaigns.map((campaign) => campaign.location).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [campaigns]
  );

  const filteredCampaigns = useMemo(() => {
    const query = search.trim().toLowerCase();
    return campaigns
      .filter((campaign) => {
        const matchesSearch = `${campaign.name} ${campaign.location}`.toLowerCase().includes(query);
        const matchesLocation = !locationFilter || campaign.location === locationFilter;
        return matchesSearch && matchesLocation;
      })
      .sort((first, second) => {
        const comparison = first.name.localeCompare(second.name);
        return sortOrder === "asc" ? comparison : -comparison;
      });
  }, [campaigns, data, search, locationFilter, sortOrder]);

  const pageCount = Math.ceil(filteredCampaigns.length / PAGE_SIZE);
  const visibleCampaigns = filteredCampaigns.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateSearch(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function updateLocation(event) {
    setLocationFilter(event.target.value);
    setPage(1);
  }

  function updateSort(event) {
    setSortOrder(event.target.value);
    setPage(1);
  }

  return (
    <div className="campaigns-navbar">
      <main className="campaigns-container">
        <h1 className="campaigns-title">Food Donation <span>Campaigns</span></h1>
        <p className="campaigns-subtitle">Find NGOs and community centers where you can donate surplus food.</p>

        <section className="campaign-filters" aria-label="Campaign filters">
          <div>
            <label className="campaign-search-label" htmlFor="campaign-search">Search campaigns by NGO or location</label>
            <input
              id="campaign-search"
              className="campaign-search"
              type="search"
              value={search}
              onChange={updateSearch}
              placeholder="e.g. Chandigarh"
            />
          </div>
          <div>
            <label className="campaign-search-label" htmlFor="campaign-location">Filter by location</label>
            <select id="campaign-location" className="campaign-select" value={locationFilter} onChange={updateLocation}>
              <option value="">All locations</option>
              {locations.map((location) => <option key={location} value={location}>{location}</option>)}
            </select>
          </div>
          <div>
            <label className="campaign-search-label" htmlFor="campaign-sort">Sort by name</label>
            <select id="campaign-sort" className="campaign-select" value={sortOrder} onChange={updateSort}>
              <option value="asc">A to Z</option>
              <option value="desc">Z to A</option>
            </select>
          </div>
        </section>

        {loading && <p role="status" className="campaign-state">Loading campaigns...</p>}
        {error && !loading && (
          <div className="campaign-state campaign-state-error" role="alert">
            <p>Unable to load campaigns. Check that the JSON Server is running.</p>
            <button type="button" className="campaign-interest" onClick={retry}>Retry</button>
          </div>
        )}

        {!loading && !error && data && campaigns.length === 0 && (
          <p className="campaign-empty" role="status">No campaigns are available right now.</p>
        )}

        {!loading && !error && campaigns.length > 0 && (
          <>
            <p className="campaigns-subtitle" aria-live="polite">
              {filteredCampaigns.length} campaign{filteredCampaigns.length === 1 ? "" : "s"} found · {interested.length} saved
            </p>
            <section className="ngo-list" aria-label="Campaign list">
              {visibleCampaigns.map((campaign) => {
                const saved = interested.includes(campaign.id);
                return (
                  <article key={campaign.id} className="ngo-card">
                    <div className="ngo-info">
                      <h2>{campaign.name}</h2>
                      <p className="ngo-detail"><strong><MdLocationOn aria-hidden="true" /> Location:</strong> {campaign.location}</p>
                      <p className="ngo-detail"><strong><MdPhone aria-hidden="true" /> Contact:</strong> {campaign.contact}</p>
                      <p className="ngo-detail"><strong><MdTimer aria-hidden="true" /> Donation Time:</strong> {campaign.time}</p>
                      <button
                        type="button"
                        className="campaign-interest"
                        aria-pressed={saved}
                        onClick={() => dispatch(toggleInterest(campaign.id))}
                      >
                        {saved ? "Remove from saved" : "Save campaign"}
                      </button>
                    </div>
                    {campaign.image && <img src={campaign.image} alt={`${campaign.name} campaign`} className="ngo-image" loading="lazy" />}
                  </article>
                );
              })}
              {filteredCampaigns.length === 0 && (
                <p className="campaign-empty" role="status">No campaigns match your search and location filter.</p>
              )}
            </section>
            {pageCount > 1 && (
              <nav className="campaign-pagination" aria-label="Campaign pages">
                <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
                <span aria-live="polite">Page {page} of {pageCount}</span>
                <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</button>
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Campaigns;
