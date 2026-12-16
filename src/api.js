const apiUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export async function requestApi(path, options) {
  const response = await fetch(apiUrl + path, options);

  if (!response.ok) {
    const error = new Error("Request failed.");
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

const donationBrowserKey = "rescuemeal-donation-browser";

export function readDonationBrowserId() {
  try {
    return localStorage.getItem(donationBrowserKey);
  } catch {
    return null;
  }
}

export function getDonationBrowserId() {
  let id = readDonationBrowserId();

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(donationBrowserKey, id);
  }

  return id;
}

export function isNgoRecord(ngo) {
  return ngo && [ngo.id, ngo.name, ngo.location, ngo.focus, ngo.centers].every((value) => typeof value === "string");
}
