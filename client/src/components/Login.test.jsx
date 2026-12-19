import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "../store/store";
import Login from "./Login";

describe("Login tests", () => {
    it("Check for text 'Welcome Back!' : ", () => {
        render(<Provider store={store}><BrowserRouter><Login /></BrowserRouter></Provider>)
        expect(screen.getByText("Welcome Back!")).toBeInTheDocument()
    })

    it("Check for text 'Email Address' : ", () => {
        render(<Provider store={store}><BrowserRouter><Login /></BrowserRouter></Provider>)
        expect(screen.getByText("Email Address")).toBeInTheDocument()
    })

    it("Check for text 'LOGIN' : ", () => {
        render(<Provider store={store}><BrowserRouter><Login /></BrowserRouter></Provider>)
        expect(screen.getByText("LOGIN")).toBeInTheDocument()
    })
})
