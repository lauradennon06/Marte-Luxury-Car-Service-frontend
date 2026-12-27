import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { cardEnvironment } from "./src/cardAcceptance.js";

// Static Vercel headers cannot interpolate the deployment-specific API origin.
function productionCardDocument() {
  let api;
  return {
    name: "production-card-document",
    apply: "build",
    enforce: "post",
    configResolved({ env }) {
      if (cardEnvironment(env.VITE_PRODUCTION_ORIGIN, env) === "production") api = env.VITE_API;
    },
    generateBundle(_, bundle) {
      const sources = api ? `'self' https://web.squarecdn.com https://pci-connect.squareup.com ${api}` : "'none'";
      const policy = `<meta id="production-card-policy" http-equiv="Content-Security-Policy" content="connect-src ${sources}">`;
      const source = bundle["index.html"].source.replace("<head>", `<head>\n    ${policy}`);
      this.emitFile({ type: "asset", fileName: "card.html", source });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), productionCardDocument()],
});
