
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import Register from "./Register";

describe("Register tests", () => {

  it("Check for text 'Start tracking your expenses today.'", () => {
    render(<BrowserRouter><Register /></BrowserRouter>);

    expect(
      screen.getByText("Start tracking your expenses today.")
    ).toBeInTheDocument();
  });

  it("Check for text 'Full Name'", () => {
    render(<BrowserRouter><Register /></BrowserRouter>);

    expect(screen.getByText("Full Name")).toBeInTheDocument();
  });

  it("Show validation errors when submitting empty form", () => {
    render(<BrowserRouter><Register /></BrowserRouter>);

    fireEvent.click(
      screen.getByRole("button", { name: "Create Account" })
    );

    expect(
      screen.getByText("Please enter your full name.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please enter your email address.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please enter your password.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please confirm your password.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please select your gender.")
    ).toBeInTheDocument();
  });

  it("Show error when passwords do not match", () => {
    render(<BrowserRouter><Register /></BrowserRouter>);

    fireEvent.change(screen.getByPlaceholderText("Your full name"), {
      target: { value: "Sara Majeed" }
    });

    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "sara@example.com" }
    });

    const passwordInputs = screen.getAllByDisplayValue("");

    fireEvent.change(passwordInputs[0], {
      target: { value: "Password@123" }
    });

    fireEvent.change(passwordInputs[1], {
      target: { value: "Different@123" }
    });

    fireEvent.change(screen.getByLabelText("Gender"), {
      target: { value: "Female" }
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Create Account" })
    );

    expect(
      screen.getByText("Passwords do not match.")
    ).toBeInTheDocument();
  });

});
