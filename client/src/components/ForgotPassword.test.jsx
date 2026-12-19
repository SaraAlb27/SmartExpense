import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import ForgotPassword from "./ForgotPassword";

describe("ForgotPassword tests", () => {
    it("Check for text 'Forget Password' : ", () => {
        render(<BrowserRouter><ForgotPassword /></BrowserRouter>)
        expect(screen.getByText("Forget Password")).toBeInTheDocument()
    })

    it("Check for text 'Send Reset Link' : ", () => {
        render(<BrowserRouter><ForgotPassword /></BrowserRouter>)
        expect(screen.getByText("Send Reset Link")).toBeInTheDocument()
    })
})
