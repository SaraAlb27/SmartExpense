import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import VerifyCode from "./VerifyCode";

describe("VerifyCode tests", () => {
    it("Check for text 'Verify Code' : ", () => {
        render(<BrowserRouter><VerifyCode /></BrowserRouter>)
        expect(screen.getByText("Verify Code")).toBeInTheDocument()
    })

    it("Check for text 'Verify' : ", () => {
        render(<BrowserRouter><VerifyCode /></BrowserRouter>)
        expect(screen.getByText("Verify")).toBeInTheDocument()
    })
})
