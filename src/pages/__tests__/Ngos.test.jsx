import { expect, test } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";

const seva = { id: "1", name: "Seva Food Foundation", focus: "Meals", location: "Chandigarh", centers: "4 centers" };
const hope = { id: "2", name: "Hope Community Trust", focus: "Kitchen", location: "Mohali", centers: "3 centers" };

test("the NGO directory shows loading, an error and a working Retry button", async () => {
  replyWith(null, 500);
  replyWith([seva]);
  renderPage("/ngos");
  expect(await screen.findByText("Loading NGOs...")).toBeInTheDocument();
  expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load NGOs.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(seva.name)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("an empty directory shows an empty message instead of an error", async () => {
  replyWith([]);
  renderPage("/ngos");
  expect(await screen.findByText("No NGOs are available right now.")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("sorting, searching and filtering by city reuse the loaded NGOs", async () => {
  replyWith([seva, hope, { name: "Incomplete" }]);
  renderPage("/ngos");
  const list = within(await screen.findByRole("region", { name: "Partner NGO list" }));
  expect(list.getAllByRole("article")).toHaveLength(2);
  expect(list.getAllByRole("heading")[0]).toHaveTextContent(hope.name);

  fireEvent.change(screen.getByLabelText("Sort by name"), { target: { value: "desc" } });
  expect(list.getAllByRole("heading")[0]).toHaveTextContent(seva.name);
  fireEvent.change(screen.getByLabelText("Search NGOs"), { target: { value: "  hOpe " } });
  expect(list.getByRole("heading")).toHaveTextContent(hope.name);
  fireEvent.change(screen.getByLabelText("City"), { target: { value: "Chandigarh" } });
  expect(screen.getByText("No NGOs match your search and filter.")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("Clear Filters resets the list and focuses the search box without fetching again", async () => {
  replyWith([seva, hope]);
  renderPage("/ngos");
  const search = await screen.findByLabelText("Search NGOs");
  const city = screen.getByLabelText("City");
  const sort = screen.getByLabelText("Sort by name");
  fireEvent.change(search, { target: { value: "Hope" } });
  fireEvent.change(city, { target: { value: "Chandigarh" } });
  fireEvent.change(sort, { target: { value: "desc" } });
  fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }));
  expect(search).toHaveFocus();
  expect(search).toHaveValue("");
  expect(city).toHaveValue("");
  expect(sort).toHaveValue("asc");
  expect(screen.getAllByRole("article")).toHaveLength(2);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("View details fetches the selected ID and Context carries the NGO into Donate", async () => {
  replyWith([hope]);
  replyWith(hope);
  renderPage("/ngos");
  fireEvent.click(await screen.findByText("View details"));
  fireEvent.click(await screen.findByText("Donate to this NGO"));
  expect(fetch).toHaveBeenCalledWith("/api/ngos/2", expect.any(Object));
  expect(await screen.findByText("Selected NGO: Hope Community Trust")).toBeInTheDocument();
});

test("Choose this NGO opens Donate directly without a detail request", async () => {
  replyWith([seva]);
  renderPage("/ngos");
  fireEvent.click(await screen.findByText("Choose this NGO"));
  expect(await screen.findByText("Selected NGO: Seva Food Foundation")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("a missing NGO shows a 404 message with a way back", async () => {
  replyWith(null, 404);
  renderPage("/ngos/999");
  expect(await screen.findByText("NGO not found")).toBeInTheDocument();
  expect(screen.getByText("Back to NGOs")).toHaveAttribute("href", "/ngos");
});
