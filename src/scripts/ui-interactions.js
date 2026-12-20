/* UI controller logic and DOM event wiring are owned by actions/ui-actions.js.
 * This file remains as a stable build entry point for the modular source layout.
 */
(function (global) {
  "use strict";
  if (!global.AlfaCodeActions) {
    throw new Error("Action registry must load before UI interactions.");
  }
})(window);
