import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    await env.deploy("Clicker", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.Clicker,
      args: [],
    });
  },
  { tags: ["Clicker"] },
);
