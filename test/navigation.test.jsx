import { beforeEach, expect, test } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";
import App from "../src/App";
import { renderPage } from "./renderPage";

beforeEach(() => {
  localStorage.clear();
});

test("the menu opens, switches the active link and closes after navigation", async () => {
  renderPage(<App />);
  const nav = within(await screen.findByRole("navigation"));
  const menu = nav.getByRole("button", { name: "Open menu" });
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(menu);
  expect(menu.getAttribute("aria-expanded")).toBe("true");
  expect(nav.getByText("Home").getAttribute("aria-current")).toBe("page");
  fireEvent.click(nav.getByText("About"));
  await screen.findByText("About", { selector: "a.active" });
  const updatedNav = within(screen.getByRole("navigation"));
  expect(updatedNav.getByRole("button").getAttribute("aria-expanded")).toBe("false");
  expect(updatedNav.getByText("Home").hasAttribute("aria-current")).toBe(false);
});

test("Donate Food opens the donation page", async () => {
  renderPage(<App />);
  fireEvent.click(await screen.findByText("Donate Food", { selector: "a" }));
  expect(await screen.findByRole("heading", { name: /Choose Your Role/i })).toBeTruthy();
});

test("the home Login button opens the login form", async () => {
  renderPage(<App />);
  const hero = await screen.findByRole("main");
  fireEvent.click(within(hero).getByText("Login"));
  expect(await screen.findByLabelText("Password")).toBeTruthy();
});

test("footer links use the same page paths as the navbar", async () => {
  renderPage(<App />);
  const footer = within(await screen.findByRole("contentinfo"));
  const nav = within(screen.getByRole("navigation"));
  const paths = nav.getAllByRole("link").map((link) => link.getAttribute("href"));
  for (const link of footer.getAllByRole("link")) {
    const path = link.getAttribute("href");
    if (path.startsWith("/")) expect(paths).toContain(path);
    else expect(path).toMatch(/^https/);
  }
  fireEvent.click(footer.getByText("NGO's"));
  expect(await screen.findByText("NGOs", { selector: "a.active" })).toBeTruthy();
});
