import { render } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthContext";
import NgoProvider from "../src/context/NgoProvider";
import auth from "../src/store/authSlice";
import campaigns from "../src/store/campaignSlice";
import submissions from "../src/store/submissionsSlice";

export function renderPage(page, path = "/") {
  const store = configureStore({ reducer: { auth, campaigns, submissions } });
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <NgoProvider>{page}</NgoProvider>
        </AuthProvider>
      </MemoryRouter>
    </Provider>
  );
  return { ...view, store };
}
