import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({ api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID, dataset: process.env.SANITY_STUDIO_DATASET || "production" }, studioHost: "mallikarao", deployment: { appId: "e9t1k1m7yeg09emwmiqlgagm" } }); // online at https://mallikarao.sanity.studio: npx sanity deploy
