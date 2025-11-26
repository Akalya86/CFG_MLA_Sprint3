import { Given, Then } from "@cucumber/cucumber";
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import LandingPage from "../../../src/components/landingPage";

let container;

Given("the landingPage component is rendered", () => {
  const { container: renderedContainer } = render(<LandingPage />);
  container = renderedContainer;
});

Then("the navbar should be visible", () => {
  // Assuming Navbar1 has a <nav> element
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

Then('the app title {string} should be visible', (title) => {
  expect(screen.getByText(title)).toBeInTheDocument();
});

Then("all features should be displayed", () => {
  const features = [
    "🏋️ Track workouts",
    "🥗 Meal & calorie tracking",
    "💧 Hydration tracker",
    "🧘 Wellness journaling",
    "📍 Jogging route suggestions",
    "📊 Detailed statistics"
  ];

  features.forEach((feature) => {
    expect(screen.getByText(feature)).toBeInTheDocument();
  });
});
