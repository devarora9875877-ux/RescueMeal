import { expect, test } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";

const contact = {
  "Full Name": "Demo Donor",
  "Email Address": "demo@example.com",
  "Phone Number": "9876543210"
};

const donor = {
  ...contact,
  "Food Name": "Rice and Dal",
  Quantity: "20 meals",
  "Pickup Date and Time": "2030-01-06T10:00",
  "Pickup Address": "Demo pickup address"
};

function fillForm(values) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

test("invalid contact details show field errors and stop submission", async () => {
  const { store } = renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm({ "Email Address": "wrong", "Phone Number": "123" });
  fireEvent.click(screen.getByText("Submit Donation"));
  expect(screen.getByText("Please enter your full name.")).toBeInTheDocument();
  expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
  expect(screen.getByText("Please enter a 10-digit phone number.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
  expect(store.getState().submissions.donations).toBe(0);
});

test("zero quantity and past pickup block saving and leave the donor count unchanged", async () => {
  const { store } = renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm({ ...donor, Quantity: "0 meals", "Pickup Date and Time": "2020-01-01T10:00" });
  fireEvent.click(screen.getByText("Submit Donation"));
  expect(screen.getByText(/positive quantity/i)).toBeInTheDocument();
  expect(screen.getByText(/future pickup/i)).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
  expect(store.getState().submissions.donations).toBe(0);
});

test("a saved donation appears in My Donations and increases the Donors counter", async () => {
  renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm(donor);
  replyWith({ id: "1" }, 201);
  fireEvent.click(screen.getByText("Submit Donation"));
  const link = await screen.findByText("View saved donation");
  const [url, options] = fetch.mock.calls[0];
  const saved = JSON.parse(options.body);
  expect(url).toBe("/api/donations");
  expect(options.method).toBe("POST");
  expect(saved).toEqual({
    browserId: expect.any(String), submissionId: expect.any(String), food: "Rice and Dal",
    quantity: "20 meals", pickupTime: "2030-01-06T10:00", ngoName: ""
  });

  replyWith([{ ...saved, id: "1" }]);
  fireEvent.click(link);
  expect(await screen.findByText("Rice and Dal")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/donations?browserId=" + saved.browserId, expect.any(Object));
  fireEvent.click(within(screen.getByRole("navigation")).getByText("Donors"));
  expect(await screen.findByText("Food donation forms completed this session: 1")).toBeInTheDocument();
});

test("a lost response leaves the counter unchanged and retry checks before saving twice", async () => {
  const { store } = renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm(donor);
  fetch.mockRejectedValueOnce(new Error("Connection lost"));
  fireEvent.click(screen.getByText("Submit Donation"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your donation");
  expect(store.getState().submissions.donations).toBe(0);

  const saved = JSON.parse(fetch.mock.calls[0][1].body);
  replyWith([{ ...saved, id: "1" }]);
  fireEvent.click(screen.getByText("Submit Donation"));
  expect(await screen.findByText("View saved donation")).toBeInTheDocument();
  expect(fetch.mock.calls[1][0]).toBe("/api/donations?submissionId=" + saved.submissionId);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(store.getState().submissions.donations).toBe(1);
});

test("missing volunteer details block the volunteer submission", async () => {
  const { store } = renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm({ "I want to": "volunteer", ...contact });
  fireEvent.click(screen.getByText("Join as Volunteer"));
  expect(screen.getByText("Please enter your city or area.")).toBeInTheDocument();
  expect(screen.getByText("Please select your availability.")).toBeInTheDocument();
  expect(screen.getByText("Please select your preferred volunteer work.")).toBeInTheDocument();
  expect(store.getState().submissions.volunteers).toBe(0);
});

test("volunteers see different fields and update only the Volunteers counter", async () => {
  const { store } = renderPage("/donate");
  await screen.findByLabelText("Full Name");
  fillForm({ "I want to": "volunteer", ...contact });
  expect(screen.queryByLabelText("Food Name")).not.toBeInTheDocument();
  fillForm({ "City or Area": "Mohali", Availability: "Weekends", "Preferred Volunteer Work": "Food Pickup" });
  fireEvent.click(screen.getByText("Join as Volunteer"));
  expect(screen.getByRole("status")).toHaveTextContent("Your volunteer form is complete.");
  expect(fetch).not.toHaveBeenCalled();
  expect(store.getState().submissions.donations).toBe(0);
  fireEvent.click(within(screen.getByRole("navigation")).getByText("Volunteers"));
  expect(await screen.findByText("Volunteer forms completed this session: 1")).toBeInTheDocument();
});
