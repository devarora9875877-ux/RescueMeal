import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./profile.css";

function validateProfileField(field, value) {
  const cleanValue = value.trim();
  if (field === "name" && cleanValue.length < 2) return "Name must contain at least 2 characters.";
  if (field === "email" && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(cleanValue)) return "Enter a valid email address.";
  return "";
}

function Profile() {
  const { currentUser, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  if (!currentUser) {
    return (
      <main className="profile-container profile-empty">
        <h1>Please log in to view your profile.</h1>
        <p>Your account details will appear here after you sign in.</p>
        <Link to="/login" className="profile-action">Go to Login</Link>
      </main>
    );
  }

  function startEditing() {
    setName(currentUser.name || "");
    setEmail(currentUser.email || "");
    setErrors({});
    setSaved(false);
    setEditing(true);
  }

  function cancelEditing() {
    setName(currentUser.name || "");
    setEmail(currentUser.email || "");
    setErrors({});
    setEditing(false);
  }

  function handleFieldChange(field, value) {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    setErrors((current) => {
      const next = { ...current };
      const fieldError = validateProfileField(field, value);
      if (fieldError) next[field] = fieldError;
      else delete next[field];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const nameError = validateProfileField("name", name);
    const emailError = validateProfileField("email", email);
    if (nameError) nextErrors.name = nameError;
    if (emailError) nextErrors.email = emailError;

    let users;
    try {
      users = JSON.parse(localStorage.getItem("users") || "[]");
    } catch {
      users = [];
    }

    const currentEmail = currentUser.email.trim().toLowerCase();
    const accountIndex = Array.isArray(users)
      ? users.findIndex((user) => user.email?.trim().toLowerCase() === currentEmail)
      : -1;

    if (!Object.keys(nextErrors).length && accountIndex === -1) {
      nextErrors.email = "Account not found. Please sign in again.";
    }

    const newEmail = email.trim().toLowerCase();
    if (!Object.keys(nextErrors).length && users.some((user, index) => (
      index !== accountIndex && user.email?.trim().toLowerCase() === newEmail
    ))) {
      nextErrors.email = "An account with this email already exists!";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const updatedAccount = { ...users[accountIndex], name: name.trim(), email: newEmail };
    users[accountIndex] = updatedAccount;

    try {
      localStorage.setItem("users", JSON.stringify(users));
    } catch {
      setErrors({ email: "Could not save your changes. Please try again." });
      return;
    }

    // AuthContext updates the current session and persists its name/email for refreshes.
    login(updatedAccount);
    setEditing(false);
    setSaved(true);
  }

  return (
    <div className="profile-navbar">
      <main className="profile-container">
        <h1 className="profile-title">My <span>Profile</span></h1>
        <p className="profile-subtitle">Manage your account details.</p>
        {saved && <p className="form-success" role="status">Profile updated successfully.</p>}
        <section className="profile-card" aria-label="Profile information">
          <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" alt="Profile avatar" className="profile-image" />
          <div className="profile-info">
            <h2>{currentUser.name || "RescueMeal User"}</h2>
            <p><strong>Email:</strong> {currentUser.email}</p>
          </div>
        </section>
        {!editing ? (
          <button type="button" className="profile-action" onClick={startEditing}>Edit Profile</button>
        ) : (
          <form className="profile-edit-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              value={name}
              onChange={(event) => handleFieldChange("name", event.target.value)}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "profile-name-error" : undefined}
            />
            {errors.name && <small className="form-error" id="profile-name-error">{errors.name}</small>}
            <label htmlFor="profile-email">Email address</label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(event) => handleFieldChange("email", event.target.value)}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "profile-email-error" : undefined}
            />
            {errors.email && <small className="form-error" id="profile-email-error">{errors.email}</small>}
            <div className="profile-actions">
              <button type="submit" className="profile-action">Save Changes</button>
              <button type="button" className="profile-cancel" onClick={cancelEditing}>Cancel</button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default Profile;
