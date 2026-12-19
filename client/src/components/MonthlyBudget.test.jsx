import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import MonthlyBudget from "./MonthlyBudget";

describe("MonthlyBudget tests", () => {
    it("Check for text 'Monthly Budget' : ", () => {
        render(<BrowserRouter><MonthlyBudget /></BrowserRouter>)
        expect(screen.getByText("Monthly Budget")).toBeInTheDocument()
    })

    it("Check for text 'Update Your Budget' : ", () => {
        render(<BrowserRouter><MonthlyBudget /></BrowserRouter>)
        expect(screen.getByText("Update Your Budget")).toBeInTheDocument()
    })

    it("Check for text 'Save Budget' : ", () => {
        render(<BrowserRouter><MonthlyBudget /></BrowserRouter>)
        expect(screen.getByText("Save Budget")).toBeInTheDocument()
    })
})
