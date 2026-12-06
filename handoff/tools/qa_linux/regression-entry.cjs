"use strict";
const fixture=process.env.NYAM_WORKBENCH_LOCAL_FIXTURE;
if(fixture)process.argv.push("--fixture",fixture);
require("./reuse/mobile/run.cjs");
