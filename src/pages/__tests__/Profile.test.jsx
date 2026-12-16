import { expect, test } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";
import { renderPage } from "../../../test/renderPage";

const account = { name: "Sam Singh", email: "sam@example.com", password: "sample123" };
const otherAccount = { name: "Jo Kaur", email: "jo@example.com", password: "another123" };

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function seedLoggedInUser(users = [account]) {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify({ name: account.name, email: account.email }));
}

test("logged-out visitors see a login prompt", async () => {
  renderPage("/profile");
  expect(await screen.findByRole("heading", { name: /please log in to view your profile/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Go to Login" })).toHaveAttribute("href", "/login");
});

test("logged-in user details appear on the profile and in the navbar", async () => {
  seedLoggedInUser();
  renderPage("/profile");
  expect(await screen.findByRole("heading", { name: "Sam Singh" })).toBeInTheDocument();
  expect(screen.getByText("sam@example.com")).toBeInTheDocument();
  expect(screen.getByText("Hi, Sam Singh")).toBeInTheDocument();
});

test("invalid names, invalid emails and another user's email are rejected", async () => {
  seedLoggedInUser([account, otherAccount]);
  renderPage("/profile");
  fireEvent.click(await screen.findByRole("button", { name: "Edit Profile" }));
  fill("Full name", "   ");
  fill("Email address", "wrong-email");
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
  expect(screen.getByText("Name must contain at least 2 characters.")).toBeInTheDocument();
  expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();

  fill("Full name", "Sam Singh");
  fill("Email address", "JO@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
  expect(screen.getByText("An account with this email already exists!")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("users"))[0].email).toBe(account.email);
});

test("successful profile editing updates AuthContext, navbar and persisted account data", async () => {
  seedLoggedInUser();
  const { unmount } = renderPage("/profile");
  fireEvent.click(await screen.findByRole("button", { name: "Edit Profile" }));
  fill("Full name", "Sam Kaur");
  fill("Email address", "sam.kaur@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

  expect(await screen.findByRole("status")).toHaveTextContent("Profile updated successfully.");
  expect(screen.getByRole("heading", { name: "Sam Kaur" })).toBeInTheDocument();
  expect(screen.getByText("Hi, Sam Kaur")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("users"))[0]).toEqual({
    name: "Sam Kaur", email: "sam.kaur@example.com", password: "sample123"
  });
  expect(JSON.parse(localStorage.getItem("currentUser"))).toEqual({
    name: "Sam Kaur", email: "sam.kaur@example.com"
  });

  unmount();
  renderPage("/profile");
  expect(await screen.findByRole("heading", { name: "Sam Kaur" })).toBeInTheDocument();
  expect(screen.getByText("sam.kaur@example.com")).toBeInTheDocument();
});

test("Cancel discards unsaved edits and restores the saved profile", async () => {
  seedLoggedInUser();
  renderPage("/profile");
  fireEvent.click(await screen.findByRole("button", { name: "Edit Profile" }));
  fill("Full name", "Temporary Name");
  fill("Email address", "temporary@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(screen.getByRole("heading", { name: "Sam Singh" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Full name")).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("users"))[0]).toEqual(account);
});


test("the updated email can be used to log in with the existing password", async () => {
  seedLoggedInUser();
  const { unmount } = renderPage("/profile");
  fireEvent.click(await screen.findByRole("button", { name: "Edit Profile" }));
  fill("Full name", "Sam New");
  fill("Email address", "sam.new@example.com");
  fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
  await screen.findByText("sam.new@example.com");

  unmount();
  renderPage("/login");
  fireEvent.change(await screen.findByLabelText("Email Address"), { target: { value: "sam.new@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "sample123" } });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
  expect(await screen.findByText("Hi, Sam New", {}, { timeout: 3000 })).toBeInTheDocument();
});
