import { beforeEach, expect, test } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";
import App from "../src/App";
import { renderPage } from "./renderPage";

const user = { name: "Sam", email: "sam@example.com", password: "sample123" };

beforeEach(() => {
  localStorage.clear();
});

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

async function signup(name, email, password, confirmation) {
  renderPage(<App />, "/signup");
  await screen.findByLabelText("Full Name");
  fill("Full Name", name);
  fill("Email Address", email);
  fill("Password", password);
  fill("Confirm Password", confirmation);
  fireEvent.click(screen.getByText("Create Account"));
}

test("signup rejects blank names", async () => {
  await signup("   ", user.email, user.password, user.password);
  expect(screen.getByRole("alert").textContent).toMatch(/name/i);
});

test("signup rejects invalid email addresses", async () => {
  await signup(user.name, "sam@example", user.password, user.password);
  expect(screen.getByRole("alert").textContent).toMatch(/valid email/i);
});

test("signup rejects short passwords", async () => {
  await signup(user.name, user.email, "123", "123");
  expect(screen.getByRole("alert").textContent).toMatch(/6 characters/);
});

test("signup checks password confirmation", async () => {
  await signup(user.name, user.email, user.password, "different");
  expect(screen.getByRole("alert").textContent).toMatch(/do not match/);
  expect(localStorage.getItem("users")).toBeNull();
});

test("changing email capitalisation cannot create a duplicate", async () => {
  localStorage.setItem("users", JSON.stringify([user]));
  await signup(user.name, "Sam@example.com", user.password, user.password);
  expect(screen.getByRole("alert").textContent).toMatch(/already exists/);
  expect(JSON.parse(localStorage.getItem("users"))).toHaveLength(1);
});

test("signup trims the name and saves a lowercase email", async () => {
  await signup(" Sam ", "Sam@example.com", user.password, user.password);
  await screen.findByText("Login to Your Account");
  expect(JSON.parse(localStorage.getItem("users"))).toEqual([user]);
});

async function submitLogin(password) {
  localStorage.setItem("users", JSON.stringify([user]));
  const view = renderPage(<App />, "/login");
  await screen.findByLabelText("Email Address");
  fill("Email Address", "SAM@example.com");
  fill("Password", password);
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
  return view;
}

test("wrong password changes loading to error", async () => {
  const { store } = await submitLogin("wrong123");
  expect(store.getState().auth.status).toBe("loading");
  await screen.findByRole("alert");
  expect(store.getState().auth.status).toBe("error");
  expect(localStorage.getItem("currentUser")).toBeNull();
});

test("login updates the navbar and persists only name and email until logout", async () => {
  const { store, unmount } = await submitLogin(user.password);
  await screen.findByText("Hi, Sam", {}, { timeout: 3000 });
  expect(store.getState().auth.status).toBe("success");
  expect(JSON.parse(localStorage.getItem("currentUser"))).toEqual({
    name: user.name,
    email: user.email
  });

  unmount();
  renderPage(<App />);
  fireEvent.click(await screen.findByText("Logout"));
  expect(screen.queryByText("Hi, Sam")).toBeNull();
  expect(localStorage.getItem("currentUser")).toBeNull();
});

test("editing a profile keeps its password and rejects another account's email", async () => {
  const other = { name: "Jo", email: "jo@example.com", password: "another123" };
  localStorage.setItem("users", JSON.stringify([user, other]));
  localStorage.setItem("currentUser", JSON.stringify(user));
  renderPage(<App />, "/profile");
  fireEvent.click(await screen.findByText("Edit Profile"));
  fill("Email address", "JO@example.com");
  fireEvent.click(screen.getByText("Save Changes"));
  expect(screen.getByText(/already exists/)).toBeTruthy();

  fill("Full name", "Sam Lee");
  fill("Email address", "lee@example.com");
  fireEvent.click(screen.getByText("Save Changes"));
  expect(screen.getByText("Hi, Sam Lee")).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("users"))[0].password).toBe(user.password);
  expect(JSON.parse(localStorage.getItem("currentUser")).password).toBeUndefined();
});
