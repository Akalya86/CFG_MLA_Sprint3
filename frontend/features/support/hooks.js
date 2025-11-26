const { Before, After } = require("@cucumber/cucumber");
const { cleanup } = require("@testing-library/react");

Before(() => {
  // Reset DOM for each scenario
  document.body.innerHTML = "<div id='root'></div>";
});

After(() => {
  cleanup();
});
