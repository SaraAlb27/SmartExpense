import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import store from "../store/store";
import Setting from "./setting";

describe("Setting tests", () => {
    it("Check for text 'Setting' : ", () => {
        render(<Provider store={store}><BrowserRouter><Setting /></BrowserRouter></Provider>)
        expect(screen.getByText("Setting")).toBeInTheDocument()
    })

    it("Check for text 'Language' : ", () => {
        render(<Provider store={store}><BrowserRouter><Setting /></BrowserRouter></Provider>)
        expect(screen.getByText("Language")).toBeInTheDocument()
    })

    it("To test the dark theme click event : ", () => {
        render(<Provider store={store}><BrowserRouter><Setting /></BrowserRouter></Provider>)
        fireEvent.click(screen.getByText("☾"))
        expect(screen.getByText("Theme")).toBeInTheDocument()
    })
})
