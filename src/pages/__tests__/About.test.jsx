import { expect, test } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";

test("About page content and accessible illustration render", async () => {
  renderPage("/about");
  expect(await screen.findByRole("heading", { name: /wanna know something about us/i })).toBeInTheDocument();
  expect(screen.getByText(/RescueMeal connects restaurants, NGOs, and volunteers/i)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /illustration representing food sharing/i })).toHaveAttribute("loading", "lazy");
  expect(screen.getByRole("heading", { name: "Be part of the change" })).toBeInTheDocument();
});

test("About page navigation links open Campaigns and Contact", async () => {
  replyWith([]);
  renderPage("/about");
  fireEvent.click(await screen.findByRole("link", { name: "Explore Campaigns" }));
  expect(await screen.findByRole("heading", { name: /food donation campaigns/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: "About" }));
  fireEvent.click(await screen.findByRole("link", { name: "Contact Our Team" }));
  expect(await screen.findByRole("heading", { name: "Contact Us" })).toBeInTheDocument();
});
