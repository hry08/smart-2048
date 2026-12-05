// This polyfill extends Function.prototype on purpose; the matching
// `no-extend-native` exception for this file lives in eslint.config.js.
Function.prototype.bind = Function.prototype.bind || function (target) {
  var self = this;
  return function (args) {
    if (!(args instanceof Array)) {
      args = [args];
    }
    self.apply(target, args);
  };
};
