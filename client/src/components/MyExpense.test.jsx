import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import MyExpenses from "./MyExpense";

describe("MyExpense tests", () => {
    it("Check for text 'My Expenses' : ", () => {
        render(<BrowserRouter><MyExpenses /></BrowserRouter>)
        expect(screen.getByText("My Expenses")).toBeInTheDocument()
    })

    it("Check for text 'Recent Transactions' : ", () => {
        render(<BrowserRouter><MyExpenses /></BrowserRouter>)
        expect(screen.getByText("Recent Transactions")).toBeInTheDocument()
    })
})
