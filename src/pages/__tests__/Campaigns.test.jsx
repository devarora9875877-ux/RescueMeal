import { expect, test } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";

const campaigns = [
  { id: "c1", name: "Zulu Food Network", location: "Patiala", contact: "+91 90000 00001", time: "9 AM - 5 PM", image: "" },
  { id: "c2", name: "Alpha Community Kitchen", location: "Chandigarh", contact: "+91 90000 00002", time: "9 AM - 5 PM", image: "" },
  { id: "c3", name: "Beta Meal Support", location: "Mohali", contact: "+91 90000 00003", time: "9 AM - 5 PM", image: "" },
  { id: "c4", name: "Gamma Food Circle", location: "Patiala", contact: "+91 90000 00004", time: "9 AM - 5 PM", image: "" },
  { id: "c5", name: "Delta Food Project", location: "Chandigarh", contact: "+91 90000 00005", time: "9 AM - 5 PM", image: "" }
];

test("campaign data loads from the campaigns endpoint and renders dynamic cards", async () => {
  replyWith(campaigns.slice(0, 2));
  renderPage("/campaigns");

  expect(await screen.findByRole("heading", { name: "Alpha Community Kitchen" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Zulu Food Network" })).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/campaigns", expect.any(Object));
});

test("campaigns show a loading state while the API request is pending", async () => {
  fetch.mockReturnValueOnce(new Promise(() => {}));
  renderPage("/campaigns");
  expect(await screen.findByText("Loading campaigns...")).toBeInTheDocument();
});

test("a failed campaign request shows an error, then Retry loads the data", async () => {
  replyWith(null, 500);
  replyWith([campaigns[0]]);
  renderPage("/campaigns");

  expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load campaigns.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByRole("heading", { name: "Zulu Food Network" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("an empty API collection has its own empty state", async () => {
  replyWith([]);
  renderPage("/campaigns");
  expect(await screen.findByText("No campaigns are available right now.")).toBeInTheDocument();
});

test("search, location filtering and alphabetical sorting work together", async () => {
  replyWith(campaigns);
  renderPage("/campaigns");
  const list = within(await screen.findByRole("region", { name: "Campaign list" }));
  expect(list.getAllByRole("heading")[0]).toHaveTextContent("Alpha Community Kitchen");

  fireEvent.change(screen.getByLabelText("Sort by name"), { target: { value: "desc" } });
  expect(list.getAllByRole("heading")[0]).toHaveTextContent("Zulu Food Network");

  fireEvent.change(screen.getByLabelText("Filter by location"), { target: { value: "Patiala" } });
  expect(list.getAllByRole("heading")).toHaveLength(2);
  expect(list.getAllByRole("heading")[0]).toHaveTextContent("Zulu Food Network");

  fireEvent.change(screen.getByLabelText("Search campaigns by NGO or location"), { target: { value: "gamma" } });
  expect(list.getAllByRole("heading")).toHaveLength(1);
  expect(list.getByRole("heading")).toHaveTextContent("Gamma Food Circle");
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("an unmatched search shows a helpful message", async () => {
  replyWith(campaigns);
  renderPage("/campaigns");
  await screen.findByRole("region", { name: "Campaign list" });
  fireEvent.change(screen.getByLabelText("Search campaigns by NGO or location"), { target: { value: "not-a-real-campaign" } });
  expect(screen.getByText("No campaigns match your search and location filter.")).toBeInTheDocument();
});

test("campaigns can be saved and removed through Redux", async () => {
  replyWith(campaigns);
  const { store } = renderPage("/campaigns");
  await screen.findByRole("heading", { name: "Alpha Community Kitchen" });
  const firstCard = screen.getAllByRole("article")[0];
  fireEvent.click(within(firstCard).getByRole("button", { name: "Save campaign" }));
  expect(store.getState().campaigns.interested).toContain("c2");
  expect(within(firstCard).getByRole("button", { name: "Remove from saved" })).toHaveAttribute("aria-pressed", "true");

  fireEvent.click(within(firstCard).getByRole("button", { name: "Remove from saved" }));
  expect(store.getState().campaigns.interested).not.toContain("c2");
  expect(within(firstCard).getByRole("button", { name: "Save campaign" })).toHaveAttribute("aria-pressed", "false");
});

test("pagination changes the visible campaign page", async () => {
  replyWith(campaigns);
  renderPage("/campaigns");
  await screen.findByRole("heading", { name: "Alpha Community Kitchen" });
  expect(screen.getAllByRole("article")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Gamma Food Circle" })).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
