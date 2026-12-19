import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import Admin from "./Admin";

describe("Admin tests", () => {
    it("Check for text 'Admin Dashboard' : ", () => {
        render(<BrowserRouter><Admin /></BrowserRouter>)
        expect(screen.getByText("Admin Dashboard")).toBeInTheDocument()
    })

    it("Check for text 'Total Users' : ", () => {
        render(<BrowserRouter><Admin /></BrowserRouter>)
        expect(screen.getByText("Total Users")).toBeInTheDocument()
    })

    it("To test the Expenses tab click event : ", () => {
        render(<BrowserRouter><Admin /></BrowserRouter>)
        fireEvent.click(screen.getByText("Expenses"))
        expect(screen.getByText("Expenses Management")).toBeInTheDocument()
    })
})
