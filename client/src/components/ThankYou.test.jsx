import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import ThankYou from "./ThankYou";

describe("ThankYou tests", () => {
    it("Check for text 'Thank You!' : ", () => {
        render(<BrowserRouter><ThankYou /></BrowserRouter>)
        expect(screen.getByText("Thank You!")).toBeInTheDocument()
    })

    it("Check for text 'Back to Home' : ", () => {
        render(<BrowserRouter><ThankYou /></BrowserRouter>)
        expect(screen.getByText("Back to Home")).toBeInTheDocument()
    })
})
