import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import store from "../store/store";
import Plan from "./Plan";

describe("Plan tests", () => {
    it("Check for text 'Monthly Budget' : ", () => {
        render(<Provider store={store}><BrowserRouter><Plan /></BrowserRouter></Provider>)
        expect(screen.getByText("Monthly Budget")).toBeInTheDocument()
    })

    it("Check for text 'Quick Actions' : ", () => {
        render(<Provider store={store}><BrowserRouter><Plan /></BrowserRouter></Provider>)
        expect(screen.getByText("Quick Actions")).toBeInTheDocument()
    })

    it("Check for text 'Spending by Category' : ", () => {
        render(<Provider store={store}><BrowserRouter><Plan /></BrowserRouter></Provider>)
        expect(screen.getByText("Spending by Category")).toBeInTheDocument()
    })
})
