import { useState } from "react";
import FormField from "../components/FormField/FormField";
import { requestApi } from "../api";
import "./Contact.css";

const initialForm = { name: "", email: "", subject: "", message: "" };

function validateField(field, value) {
  const cleanValue = value.trim();
  if (field === "name" && cleanValue.length < 2) return "Please enter your full name (at least 2 characters).";
  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanValue)) return "Please enter a valid email address.";
  if (field === "subject" && cleanValue.length < 3) return "Subject must contain at least 3 characters.";
  if (field === "message" && cleanValue.length < 10) return "Message must contain at least 10 characters.";
  return "";
}

function validateForm(values) {
  return Object.keys(initialForm).reduce((nextErrors, field) => {
    const error = validateField(field, values[field]);
    if (error) nextErrors[field] = error;
    return nextErrors;
  }, {});
}

function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSuccessMessage("");
    setSubmitError("");
    setErrors((current) => {
      const next = { ...current };
      const fieldError = validateField(name, value);
      if (fieldError) next[name] = fieldError;
      else delete next[name];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    setSuccessMessage("");
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await requestApi("/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          createdAt: new Date().toISOString()
        })
      });
      setSuccessMessage("Thanks for reaching out! Your message has been submitted.");
      setForm(initialForm);
      setErrors({});
    } catch {
      setSubmitError("We could not send your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="contact-navbar">
      <main className="contact-container">
        <h1 className="contact-title">Contact Us</h1>
        <p className="contact-subtitle">We’d love to hear from you!</p>
        <p className="contact-demo-note">Demo form: use sample details only. Submissions are stored in a shared mock API, so do not enter private or sensitive information.</p>
        {successMessage && <p className="form-success" role="status">{successMessage}</p>}
        {submitError && <p className="form-error form-submit-error" role="alert">{submitError}</p>}
        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Full Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            error={errors.name}
            inputClassName="contact-input"
            autoComplete="name"
          />
          <FormField
            label="Email Address"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email Address"
            error={errors.email}
            inputClassName="contact-input"
            autoComplete="email"
          />
          <FormField
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            placeholder="Subject"
            error={errors.subject}
            inputClassName="contact-input"
          />
          <label className="contact-message-field" htmlFor="message">
            Your Message
            <textarea
              id="message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Your Message (at least 10 characters)"
              className="contact-textarea"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              required
            />
            {errors.message && <span className="form-field-error" id="message-error">{errors.message}</span>}
          </label>
          <button type="submit" className="contact-button" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default Contact;
