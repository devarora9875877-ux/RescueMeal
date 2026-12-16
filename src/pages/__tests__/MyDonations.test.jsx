import { expect, jest, test } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";
import { getDonationBrowserId } from "../../api";

const donation = {
  id: "7", food: "Rice", quantity: "20 meals",
  pickupTime: "2030-01-06T10:00", ngoName: "Hope Community Trust"
};

function openSavedDonation() {
  getDonationBrowserId();
  replyWith([donation]);
  renderPage("/my-donations");
}

test("a new browser sees an empty list without requesting other donations", async () => {
  renderPage("/my-donations");
  expect(await screen.findByText("No donations yet.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("a negative quantity and past pickup block the edit request", async () => {
  openSavedDonation();
  fireEvent.click(await screen.findByText("Edit"));
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "-5 meals" } });
  fireEvent.change(screen.getByLabelText("Pickup Date and Time"), { target: { value: "2020-01-01T10:00" } });
  fireEvent.click(screen.getByText("Save Changes"));
  expect(screen.getByText(/positive quantity/i)).toBeInTheDocument();
  expect(screen.getByText(/future pickup/i)).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("editing validates food, sends a PATCH and reloads the updated card", async () => {
  openSavedDonation();
  fireEvent.click(await screen.findByText("Edit"));
  const input = screen.getByLabelText("Food Name");
  fireEvent.change(input, { target: { value: "  " } });
  fireEvent.click(screen.getByText("Save Changes"));
  expect(screen.getByText("Please enter the food name.")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);

  fireEvent.change(input, { target: { value: "Dal" } });
  replyWith({ ...donation, food: "Dal" });
  replyWith([{ ...donation, food: "Dal" }]);
  fireEvent.click(screen.getByText("Save Changes"));
  expect(await screen.findByRole("heading", { name: "Dal" })).toBeInTheDocument();
  const [url, options] = fetch.mock.calls[1];
  expect(url).toBe("/api/donations/7");
  expect(options.method).toBe("PATCH");
  expect(JSON.parse(options.body)).toEqual({
    food: "Dal", quantity: donation.quantity, pickupTime: donation.pickupTime
  });
});

test("a failed edit keeps the draft until Cancel restores the saved value", async () => {
  openSavedDonation();
  fireEvent.click(await screen.findByText("Edit"));
  fireEvent.change(screen.getByLabelText("Food Name"), { target: { value: "Dal" } });
  replyWith(null, 500);
  fireEvent.click(screen.getByText("Save Changes"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not update the donation.");
  expect(screen.getByLabelText("Food Name")).toHaveValue("Dal");
  fireEvent.click(screen.getByText("Cancel"));
  expect(screen.getByRole("heading", { name: "Rice" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("cancelling keeps the donation and confirming sends DELETE", async () => {
  openSavedDonation();
  const confirm = jest.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  const button = await screen.findByText("Delete");
  fireEvent.click(button);
  expect(confirm).toHaveBeenCalledWith("Delete this donation?");
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Rice")).toBeInTheDocument();

  replyWith(null, 204);
  replyWith([]);
  fireEvent.click(button);
  expect(await screen.findByText("No donations yet.")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/donations/7", { method: "DELETE" });
  expect(screen.queryByText("Rice")).not.toBeInTheDocument();
});

test("a failed delete keeps the saved donation visible", async () => {
  openSavedDonation();
  jest.spyOn(window, "confirm").mockReturnValue(true);
  replyWith(null, 500);
  fireEvent.click(await screen.findByText("Delete"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the donation.");
  expect(screen.getByText("Rice")).toBeInTheDocument();
});
