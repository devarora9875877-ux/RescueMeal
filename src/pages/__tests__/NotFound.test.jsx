import { expect, test } from "@jest/globals";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderPage } from "../../../test/renderPage";

test("an invalid URL displays the custom Not Found page", async () => {
  renderPage("/this-page-does-not-exist");
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /404 illustration/i })).toBeInTheDocument();
});

test("Back to Home uses React Router navigation", async () => {
  renderPage("/unknown-route");
  fireEvent.click(await screen.findByRole("link", { name: "Back to Home" }));
  const navigation = await screen.findByRole("navigation", { name: "Main navigation" });
  expect(within(navigation).getByRole("link", { name: "Home", exact: true })).toHaveAttribute("href", "/");
});
