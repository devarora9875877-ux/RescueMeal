import { expect, jest, test } from "@jest/globals";
import { validateDonationFields } from "../../donationFields";

test("blank food, quantity and pickup time each have their own error", () => {
  const errors = validateDonationFields({ food: "  ", quantity: " ", pickupTime: "" });
  expect(errors).toEqual({
    food: "Please enter the food name.",
    quantity: "Please enter the food quantity.",
    pickupTime: "Please select a pickup date and time."
  });
});

test("complete donation fields return no errors", () => {
  const errors = validateDonationFields({ food: "Rice", quantity: "20 meals", pickupTime: "2030-01-06T10:00" });
  expect(errors).toEqual({});
});

test.each(["0 meals", "-5 meals", "abc", "2.5.4 kg"])("rejects invalid quantity %s", (quantity) => {
  const errors = validateDonationFields({ food: "Rice", quantity, pickupTime: "2030-01-06T10:00" });
  expect(errors.quantity).toBeDefined();
});

test.each(["20", "2.5 kg", "500g"])("accepts positive quantity %s", (quantity) => {
  const errors = validateDonationFields({ food: "Rice", quantity, pickupTime: "2030-01-06T10:00" });
  expect(errors.quantity).toBeUndefined();
});

test("pickup must be later than the current time", () => {
  jest.spyOn(Date, "now").mockReturnValue(Date.parse("2030-01-06T10:00"));
  const fields = { food: "Rice", quantity: "2 kg" };
  expect(validateDonationFields({ ...fields, pickupTime: "2030-01-06T10:00" }).pickupTime).toBeDefined();
  expect(validateDonationFields({ ...fields, pickupTime: "2030-01-06T10:01" })).toEqual({});
});
