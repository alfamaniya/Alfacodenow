import { test } from "@playwright/test";
import { registerAlfaCodeSuite } from "../support/core-suite.js";

registerAlfaCodeSuite(test, "STANDALONE", true);
