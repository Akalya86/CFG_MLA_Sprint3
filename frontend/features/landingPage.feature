Feature: Landing Page

  Scenario: Landing page renders correctly
    Given the LandingPage component is rendered
    Then the navbar should be visible
    And the app title "MLA FITNESS & WELLNESS" should be visible
    And all features should be displayed