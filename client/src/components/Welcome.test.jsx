import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import Welcome from "./Welcome";

describe("Welcome tests", () => {
    it("Check for text 'Smart Expense' : ", () => {
        render(<BrowserRouter><Welcome /></BrowserRouter>)
        expect(screen.getByText("Smart Expense")).toBeInTheDocument()
    })

    it("Check for text 'Spend Smart, Save More' : ", () => {
        render(<BrowserRouter><Welcome /></BrowserRouter>)
        expect(screen.getByText("Spend Smart, Save More")).toBeInTheDocument()
    })

    it("Check for text 'Get Started' : ", () => {
        render(<BrowserRouter><Welcome /></BrowserRouter>)
        expect(screen.getByText("Get Started")).toBeInTheDocument()
    })
})
