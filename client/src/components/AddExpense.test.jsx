import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import AddExpense from "./AddExpense";
import { Provider } from "react-redux";
import store from "../store/store";
describe("AddExpense tests", () => {
    it("Check for text 'Add New Expense' : ", () => {
        render(<BrowserRouter><AddExpense /></BrowserRouter>)
        expect(screen.getByText("Add New Expense")).toBeInTheDocument()
    })

    it("Check for text 'Expense Name' : ", () => {
        render(<BrowserRouter><AddExpense /></BrowserRouter>)
        expect(screen.getByText("Expense Name")).toBeInTheDocument()
    })

    it("Check for text 'Save Expense' : ", () => {
        render(<BrowserRouter><AddExpense /></BrowserRouter>)
        expect(screen.getByText("Save Expense")).toBeInTheDocument()
    })

    it("Check required fields validation", () => {
    localStorage.setItem(
        "currentUser",
        JSON.stringify({ id: "test123" })
    );

    render(
        <BrowserRouter>
            <AddExpense />
        </BrowserRouter>
    );

    fireEvent.click(screen.getByText("Save Expense"));

    expect(screen.getByText("Amount is required.")).toBeInTheDocument();
    expect(screen.getByText("Expense name is required.")).toBeInTheDocument();
    expect(screen.getByText("Please select a valid category.")).toBeInTheDocument();
});
})
