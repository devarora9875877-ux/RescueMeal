import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "../components/FormField/FormField";
import { readDonationBrowserId, requestApi } from "../api";
import { validateDonationFields } from "../donationFields";
import useApiData from "../hooks/useApiData";
import "./Donate.css";
import "./Ngos.css";

function MyDonations() {
  const browserId = readDonationBrowserId();
  const path = browserId ? "/donations?browserId=" + encodeURIComponent(browserId) : null;
  const { data, error, loading, retry } = useApiData(path);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const failed = error || (path && !loading && !Array.isArray(data));
  const donations = Array.isArray(data) ? data.filter((item) => (
    item && [item.id, item.food, item.quantity, item.pickupTime, item.ngoName].every((value) => typeof value === "string")
  )) : [];

  function startEditing(donation) {
    setEditing({ id: donation.id, food: donation.food, quantity: donation.quantity, pickupTime: donation.pickupTime });
    setErrors({});
    setMessage("");
    setActionError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setEditing((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (busy) return;

    const nextErrors = validateDonationFields(editing);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    setActionError("");
    try {
      await requestApi("/donations/" + encodeURIComponent(editing.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          food: editing.food.trim(),
          quantity: editing.quantity.trim(),
          pickupTime: editing.pickupTime
        })
      });
      setEditing(null);
      setMessage("Donation updated.");
      retry();
    } catch {
      setActionError("Could not update the donation. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    if (busy || !window.confirm("Delete this donation?")) return;

    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      await requestApi("/donations/" + encodeURIComponent(id), { method: "DELETE" });
      setMessage("Donation deleted.");
      retry();
    } catch {
      setActionError("Could not delete the donation. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ngos-page">
      <div className="ngos-main">
        <section className="ngos-heading">
          <h1>My <span>Donations</span></h1>
          <p>View and manage demo donations saved from this browser.</p>
          <Link className="ngo-select-link" to="/donate">Make a donation</Link>
        </section>

        {message && <p className="ngos-status" role="status">{message}</p>}
        {actionError && <p className="ngos-error" role="alert">{actionError}</p>}
        {loading && <p className="ngos-status" role="status">Loading donations...</p>}
        {failed && (
          <div className="ngos-error">
            <p role="alert">Unable to load donations.</p>
            <button type="button" className="ngos-action" onClick={retry}>Retry</button>
          </div>
        )}

        {!loading && !failed && (
          donations.length === 0 ? (
            <p className="ngos-status" role="status">No donations yet.</p>
          ) : (
            <section className="ngos-grid" aria-label="Saved donations">
              {donations.map((donation) => (
                <article className="ngos-card" key={donation.id}>
                  <h2>{donation.food}</h2>
                  <p><strong>Quantity:</strong> {donation.quantity}</p>
                  <p><strong>Pickup:</strong> <time dateTime={donation.pickupTime}>{donation.pickupTime.replace("T", " at ")}</time></p>
                  <p><strong>NGO:</strong> {donation.ngoName || "No NGO selected"}</p>

                  {editing?.id === donation.id ? (
                    <form className="donate-edit-form" onSubmit={handleSave} noValidate>
                      <fieldset className="donate-form-grid" disabled={busy} aria-label="Edit donation details">
                        <FormField label="Food Name" name="food" value={editing.food} onChange={handleChange} error={errors.food} />
                        <FormField label="Quantity" name="quantity" value={editing.quantity} onChange={handleChange} error={errors.quantity} />
                        <FormField label="Pickup Date and Time" name="pickupTime" type="datetime-local" value={editing.pickupTime} onChange={handleChange} error={errors.pickupTime} />
                      </fieldset>
                      <div className="ngos-actions">
                        <button type="submit" className="ngos-action" disabled={busy}>{busy ? "Saving..." : "Save Changes"}</button>
                        <button type="button" className="ngos-action" disabled={busy} onClick={() => { setEditing(null); setActionError(""); }}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div className="ngos-actions">
                      <button type="button" className="ngos-action" disabled={busy || Boolean(editing)} onClick={() => startEditing(donation)}>Edit</button>
                      <button type="button" className="ngos-action" disabled={busy || Boolean(editing)} onClick={() => handleDelete(donation.id)}>Delete</button>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )
        )}
      </div>
    </main>
  );
}

export default MyDonations;
