/* ============ Central Action Registry ============ */
(function (global) {
  "use strict";

  var NAME_PATTERN = /^[a-z][A-Za-z0-9-]*$/;
  var groups = Object.create(null);
  var actions = Object.create(null);

  function validateName(value, label) {
    if (typeof value !== "string" || !NAME_PATTERN.test(value)) {
      throw new TypeError(label + " must start with a letter and contain only letters, numbers, or hyphens.");
    }
  }

  function actionKey(group, name) {
    return group + ":" + name;
  }

  function normalizeError(error) {
    return {
      code: "ACTION_FAILED",
      message: error && typeof error.message === "string"
        ? error.message
        : String(error)
    };
  }

  function registerGroup(name, handlers) {
    validateName(name, "Action group name");
    if (Object.prototype.hasOwnProperty.call(groups, name)) {
      throw new Error("Action group already registered: " + name);
    }

    var source = handlers === undefined || handlers === null ? {} : handlers;
    if (typeof source !== "object" || Array.isArray(source)) {
      throw new TypeError("Action group handlers must be an object.");
    }

    var entries = Object.keys(source).map(function (actionName) {
      validateName(actionName, "Action name");
      if (typeof source[actionName] !== "function") {
        throw new TypeError("Action handler must be a function: " + name + ":" + actionName);
      }
      return [actionName, source[actionName]];
    });

    groups[name] = true;
    entries.forEach(function (entry) {
      actions[actionKey(name, entry[0])] = entry[1];
    });
  }

  function register(group, name, handler) {
    validateName(group, "Action group name");
    validateName(name, "Action name");

    if (!Object.prototype.hasOwnProperty.call(groups, group)) {
      throw new Error("Register the action group before adding actions: " + group);
    }
    if (typeof handler !== "function") {
      throw new TypeError("Action handler must be a function: " + group + ":" + name);
    }

    var key = actionKey(group, name);
    if (Object.prototype.hasOwnProperty.call(actions, key)) {
      throw new Error("Action already registered: " + key);
    }
    actions[key] = handler;
  }

  function run(group, name, context) {
    var key;
    try {
      validateName(group, "Action group name");
      validateName(name, "Action name");
      key = actionKey(group, name);
    } catch (error) {
      return Promise.resolve({
        ok: false,
        status: "rejected",
        group: group,
        name: name,
        error: {
          code: "INVALID_ACTION_REFERENCE",
          message: error.message
        }
      });
    }

    if (!Object.prototype.hasOwnProperty.call(actions, key)) {
      return Promise.resolve({
        ok: false,
        status: "rejected",
        group: group,
        name: name,
        error: {
          code: "ACTION_NOT_FOUND",
          message: "Unknown action: " + key
        }
      });
    }

    var actionContext = context === undefined || context === null ? {} : context;
    return Promise.resolve()
      .then(function () {
        return actions[key](actionContext);
      })
      .then(function (value) {
        return {
          ok: true,
          status: "fulfilled",
          group: group,
          name: name,
          value: value
        };
      }, function (error) {
        return {
          ok: false,
          status: "rejected",
          group: group,
          name: name,
          error: normalizeError(error)
        };
      });
  }

  global.AlfaCodeActions = Object.freeze({
    version: 1,
    registerGroup: registerGroup,
    register: register,
    run: run,
    has: function (group, name) {
      if (typeof group !== "string" || typeof name !== "string") return false;
      return typeof actions[actionKey(group, name)] === "function";
    }
  });
})(window);
