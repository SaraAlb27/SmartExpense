import React from 'react'
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("To test if specified text is found or not :", () => {

    it("Check for text 'Smart Expense' : ", () => {
        render(<App />)
        expect(screen.getByText("Smart Expense")).toBeInTheDocument()
    })

    it("Check for text 'Spend Smart, Save More' : ", () => {
        render(<App />)
        expect(screen.getByText("Spend Smart, Save More")).toBeInTheDocument()
    })

    it("Check for text 'Get Started' : ", () => {
        render(<App />)
        expect(screen.getByText("Get Started")).toBeInTheDocument()
    })
})
