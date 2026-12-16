import { expect, test } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react";
import { renderPage, replyWith } from "../../../test/renderPage";

async function renderContactPage() {
  renderPage("/contact");
  await screen.findByRole("button", { name: "Send Message" });
}

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(new RegExp(label, "i")), { target: { value } });
}

function fillValidContactForm() {
  fill("Full Name", "Alex Singh");
  fill("Email Address", "alex@example.com");
  fill("Subject", "Food donation question");
  fill("Your Message", "I would like to know how I can donate food.");
}

test("empty contact form shows an individual validation message for every field", async () => {
  await renderContactPage();
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  expect(await screen.findByText("Please enter your full name (at least 2 characters).")).toBeInTheDocument();
  expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
  expect(screen.getByText("Subject must contain at least 3 characters.")).toBeInTheDocument();
  expect(screen.getByText("Message must contain at least 10 characters.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("whitespace-only values and invalid email addresses are rejected", async () => {
  await renderContactPage();
  fill("Full Name", "   ");
  fill("Email Address", "not-an-email");
  fill("Subject", "   ");
  fill("Your Message", "          ");
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  expect(screen.getByText("Please enter your full name (at least 2 characters).")).toBeInTheDocument();
  expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
  expect(screen.getByText("Subject must contain at least 3 characters.")).toBeInTheDocument();
  expect(screen.getByText("Message must contain at least 10 characters.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("message must contain at least ten non-whitespace characters", async () => {
  await renderContactPage();
  fill("Full Name", "Alex Singh");
  fill("Email Address", "alex@example.com");
  fill("Subject", "Hello");
  fill("Your Message", "short msg");
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  expect(screen.getByText("Message must contain at least 10 characters.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("correcting a field clears that field's validation message", async () => {
  await renderContactPage();
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
  fill("Email Address", "alex@example.com");
  expect(screen.queryByText("Please enter a valid email address.")).not.toBeInTheDocument();
});

test("valid contact submission POSTs sample message data and shows success", async () => {
  replyWith({ id: "1", name: "Alex Singh" }, 201);
  await renderContactPage();
  fillValidContactForm();
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));

  expect(await screen.findByRole("status")).toHaveTextContent("Your message has been submitted.");
  expect(fetch).toHaveBeenCalledWith("/api/messages", expect.objectContaining({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: expect.any(String)
  }));
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(expect.objectContaining({
    name: "Alex Singh",
    email: "alex@example.com",
    subject: "Food donation question",
    message: "I would like to know how I can donate food."
  }));
});

test("an API failure displays an error and keeps the user's form values", async () => {
  replyWith({ message: "failed" }, 500);
  await renderContactPage();
  fillValidContactForm();
  fireEvent.click(screen.getByRole("button", { name: "Send Message" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("We could not send your message.");
  expect(screen.getByLabelText("Full Name")).toHaveValue("Alex Singh");
});
