import { useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { isNgoRecord } from "../api";
import NgoContext from "../context/NgoContext";
import useApiData from "../hooks/useApiData";
import "./Ngos.css";

function NgoDetails() {
  const { id } = useParams();
  const { setSelectedNgo } = useContext(NgoContext);
  const { data: ngo, error, loading, retry } = useApiData("/ngos/" + encodeURIComponent(id));
  const validNgo = isNgoRecord(ngo);

  return (
    <main className="ngos-page">
      <div className="ngos-main">
        <Link className="ngo-select-link" to="/ngos">Back to NGOs</Link>

        {loading && <p className="ngos-status" role="status">Loading NGO details...</p>}
        {error?.status === 404 && <h1 className="ngos-status">NGO not found</h1>}
        {!loading && !validNgo && error?.status !== 404 && (
          <div className="ngos-error">
            <p role="alert">Unable to load NGO details.</p>
            <button className="ngos-action" type="button" onClick={retry}>Retry</button>
          </div>
        )}

        {validNgo && (
          <article className="ngos-card ngo-details">
            <span className="ngo-focus">{ngo.focus}</span>
            <h1>{ngo.name}</h1>
            <p><strong>Location:</strong> {ngo.location}</p>
            <p><strong>Active Centers:</strong> {ngo.centers}</p>
            <div className="ngos-actions">
              <Link className="ngos-action" to="/donate" onClick={() => setSelectedNgo(ngo)}>Donate to this NGO</Link>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}

export default NgoDetails;
