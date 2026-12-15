import { expect, test } from "bun:test";
import { request } from "@/lib/api/request";
import { request as publicRequest } from "@/lib/api";
import { requireAuth } from "@/lib/auth";
import { useEazo } from "@eazo/sdk/react";
import { AppAgentButton } from "@/components/app-agent-button";

test("documented API and SDK imports resolve", () => {
  expect(publicRequest).toBe(request);
  for (const helper of [request, requireAuth, useEazo, AppAgentButton]) {
    expect(typeof helper).toBe("function");
  }
});
