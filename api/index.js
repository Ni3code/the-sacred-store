import { sandboxCheckout } from "../server/sandbox.mjs";

export default {
  fetch(request) {
    return sandboxCheckout(request, process.env);
  },
};
