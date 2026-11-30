import test from "node:test";import assert from "node:assert/strict";import {execFileSync} from "node:child_process";
test("maintenance rollback uses a real isolated git remote and refuses stale candidate",()=>{const result=execFileSync("bash",["scripts/rehearse-maintenance-rollback.sh"],{encoding:"utf8"});assert.match(result,/Rollback rehearsal passed/);});
