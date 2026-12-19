
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "../store/store";
import Notifications from "./Notification";
import { setUser } from "../features/userSlice";
import { beforeEach, afterEach, vi } from "vitest";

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
  vi.fn().mockImplementation((url, options = {}) => {
    if (options.method === "PUT") {
      return Promise.resolve({
        ok: true,
        json: async () => ({ message: "Notifications updated" })
      });
    }

    return Promise.resolve({
      ok: true,
      json: async () => [
        {
          _id: "notification-1",
          title: "Budget Warning",
          message: "You are close to your monthly budget.",
          createdAt: new Date().toISOString(),
          isRead: false
        }
      ]
    });
  })
);
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("Notification tests", () => {
  it("Check for text 'Notifications'", () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Notifications />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText("Notifications")).toBeInTheDocument();
  });

it("Check for text 'Budget Warning'", async () => {
  render(
    <Provider store={store}>
      <BrowserRouter>
        <Notifications />
      </BrowserRouter>
    </Provider>
  );

  expect(await screen.findByText("Budget Warning")).toBeInTheDocument();
});

it("To test the mark as read click event", async () => {
  render(
    <Provider store={store}>
      <BrowserRouter>
        <Notifications />
      </BrowserRouter>
    </Provider>
  );

  await screen.findByText("Budget Warning");
  fireEvent.click(screen.getByText("Mark all as read"));

  expect(screen.getByText("Budget Warning")).toBeInTheDocument();
});
});
