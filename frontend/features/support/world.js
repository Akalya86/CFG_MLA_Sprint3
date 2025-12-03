const { setWorldConstructor } = require("@cucumber/cucumber");
const { render, screen } = require("@testing-library/react");

class CustomWorld {
  constructor() {
    this.render = render;
    this.screen = screen;
    this.component = null;
  }
}

setWorldConstructor(CustomWorld);
