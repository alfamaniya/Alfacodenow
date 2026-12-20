(function (global) {
  "use strict";

  global.AlfaCodeSimpleEditor = {
    getValue: function (textarea) {
      return textarea.value;
    },
    setValue: function (textarea, value) {
      textarea.value = value;
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };
})(window);
