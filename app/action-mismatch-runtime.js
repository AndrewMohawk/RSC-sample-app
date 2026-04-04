"use strict";

async function plainAction(formData) {
  return {
    from: "plain",
    note: String(formData.get("note") || ""),
  };
}

async function statefulAction(prevState, formData) {
  return {
    from: "stateful",
    prevState,
    note: String(formData.get("note") || ""),
  };
}

module.exports = { plainAction, statefulAction };
