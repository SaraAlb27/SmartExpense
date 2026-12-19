import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import store from "../store/store";
import Profile from "./Profile";

describe("Profile tests", () => {
    it("Check for text 'My Profile' : ", () => {
        render(<Provider store={store}><BrowserRouter><Profile /></BrowserRouter></Provider>)
        expect(screen.getByText("My Profile")).toBeInTheDocument()
    })

    it("Check for text 'Full Name' : ", () => {
        render(<Provider store={store}><BrowserRouter><Profile /></BrowserRouter></Provider>)
        expect(screen.getByText("Full Name")).toBeInTheDocument()
    })

    it("Check for text 'Save Changes' : ", () => {
        render(<Provider store={store}><BrowserRouter><Profile /></BrowserRouter></Provider>)
        expect(screen.getByText("Save Changes")).toBeInTheDocument()
    })
})
