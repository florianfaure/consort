import { createRequire } from "node:module";

/** This package's version, read from its package.json. */
export const VERSION: string = createRequire(import.meta.url)("../package.json").version;
