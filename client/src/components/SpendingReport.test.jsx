
import React from "react";
import {
  render,
  screen,
  waitFor
} from "@testing-library/react";
import {
  describe,
  expect,
  it,
  beforeEach,
  afterEach,
  vi
} from "vitest";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "../store/store";
import { setUser } from "../features/userSlice";
import SpendingReports from "./SpendingReport";

describe("SpendingReport tests", () => {

  beforeEach(() => {
    localStorage.setItem("token", "test-token");

    store.dispatch(
      setUser({
        id: "test-user",
        name: "Test User"
      })
    );

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => []
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  const renderReports = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <SpendingReports />
        </BrowserRouter>
      </Provider>
    );
  };

  it("Check for text 'Spending Reports'", async () => {
    renderReports();

    expect(
      screen.getByText("Spending Reports")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
  });

  it("Check for text 'Monthly Overview'", async () => {
    renderReports();

    expect(
      screen.getByText("Monthly Overview")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
  });

  it("Check for text 'Expense Breakdown'", async () => {
    renderReports();

    expect(
      screen.getByText("Expense Breakdown")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled();
    });
  });

});
