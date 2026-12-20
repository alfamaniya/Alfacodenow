/* ============ Central Action Registry ============ */
(function (global) {
  "use strict";

  var groups = Object.create(null);
  var actions = Object.create(null);

  function registerGroup(name, handlers) {
    if (!name || typeof name !== "string") {
      throw new TypeError("Action group name must be a non-empty string.");
    }
    if (groups[name]) {
      throw new Error("Action group already registered: " + name);
    }
    groups[name] = true;

    Object.keys(handlers || {}).forEach(function (actionName) {
      register(name, actionName, handlers[actionName]);
    });
  }

  function register(group, name, handler) {
    if (!groups[group]) {
      throw new Error("Register the action group before adding actions: " + group);
    }
    if (!name || typeof handler !== "function") {
      throw new TypeError("An action name and function handler are required.");
    }
    var key = group + ":" + name;
    if (actions[key]) throw new Error("Action already registered: " + key);
    actions[key] = handler;
  }

  function run(group, name, context) {
    var key = group + ":" + name;
    if (!actions[key]) {
      console.warn("[Alfa-Code] Unknown action:", key);
      return false;
    }
    actions[key](context);
    return true;
  }

  global.AlfaCodeActions = {
    registerGroup: registerGroup,
    register: register,
    run: run,
    has: function (group, name) {
      return typeof actions[group + ":" + name] === "function";
    }
  };
})(window);
