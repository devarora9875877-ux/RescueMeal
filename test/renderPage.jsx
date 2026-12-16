import { beforeEach, jest } from "@jest/globals";
import { render } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App";
import { AuthProvider } from "../src/context/AuthContext";
import NgoProvider from "../src/context/NgoProvider";
import submissionReducer from "../src/store/submissionsSlice";

beforeEach(() => {
  localStorage.clear();
  globalThis.fetch = jest.fn();
});

export function replyWith(data, status = 200) {
  fetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  });
}

export function renderPage(path) {
  const store = configureStore({ reducer: { submissions: submissionReducer } });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <NgoProvider>
            <App />
          </NgoProvider>
        </AuthProvider>
      </MemoryRouter>
    </Provider>
  );

  return store;
}
