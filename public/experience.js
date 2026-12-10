import { mountAll, unmountAll } from "./moments/moments.js";

// Mount against the current page so client-side navigation can initialize again.
window.balamExperience = {
  mount(root) {
    return mountAll(root);
  },
  unmount(root) {
    unmountAll(root);
  },
};
