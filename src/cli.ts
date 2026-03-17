import { Command } from "commander";
import { redirectsCmd } from "./commands/redirects.js";
import { domainsCmd } from "./commands/domains.js";
import { emailForwardsCmd } from "./commands/email-forwards.js";
import { analyticsCmd } from "./commands/analytics.js";
import { teamCmd } from "./commands/team.js";
import { testCmd, qrCmd } from "./commands/utils.js";

const program = new Command();

program
  .name("redirect-pizza-cli")
  .description("CLI for managing redirect.pizza redirects, domains, email forwards, and analytics")
  .version("1.0.0");

program.addCommand(redirectsCmd);
program.addCommand(domainsCmd);
program.addCommand(emailForwardsCmd);
program.addCommand(analyticsCmd);
program.addCommand(teamCmd);
program.addCommand(testCmd);
program.addCommand(qrCmd);

program.parse();
