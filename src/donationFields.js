export function validateDonationFields({ food, quantity, pickupTime }) {
  const errors = {};
  const amount = quantity.trim();
  const pickup = Date.parse(pickupTime);

  if (!food.trim()) errors.food = "Please enter the food name.";

  if (!amount) {
    errors.quantity = "Please enter the food quantity.";
  } else if (!/^\d+(\.\d+)?\s*[a-z]*$/i.test(amount) || parseFloat(amount) <= 0) {
    errors.quantity = "Enter a positive quantity, like 20 meals or 2.5 kg.";
  }

  if (!pickupTime) {
    errors.pickupTime = "Please select a pickup date and time.";
  } else if (Number.isNaN(pickup) || pickup <= Date.now()) {
    errors.pickupTime = "Choose a future pickup date and time.";
  }

  return errors;
}
