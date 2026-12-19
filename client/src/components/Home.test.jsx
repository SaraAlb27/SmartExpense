import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import Home from "./Home";

describe("Home tests", () => {
    it("Check for text 'Spend Smart, Live Better' : ", () => {
        render(<BrowserRouter><Home /></BrowserRouter>)
        expect(screen.getByText("Spend Smart, Live Better")).toBeInTheDocument()
    })

    it("Check for text 'Start Your Savings Journey' : ", () => {
        render(<BrowserRouter><Home /></BrowserRouter>)
        expect(screen.getByText("Start Your Savings Journey")).toBeInTheDocument()
    })
})
