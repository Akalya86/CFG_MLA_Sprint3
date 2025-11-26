// Enable Babel so Cucumber can run React/JSX
require("@babel/register")({
  extensions: [".js", ".jsx"],
});

// JSDOM setup for simulating a browser environment
const { JSDOM } = require("jsdom");

const dom = new JSDOM("<!DOCTYPE html><html><body><div id='root'></div></body></html>", {
  url: "http://localhost/",
});

global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;

// Allow React Testing Library to work:
global.HTMLElement = dom.window.HTMLElement;
global.Node = dom.window.Node;
