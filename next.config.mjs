import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

export default (phase) => ({
  // A production build must not replace chunks used by a running dev server.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  devIndicators: false,
});
