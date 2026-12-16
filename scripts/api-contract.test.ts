import { expect, mock, test } from "bun:test";
import { request } from "@/lib/api/request";
import { request as publicRequest } from "@/lib/api";
import { useEazo } from "@eazo/sdk/react";
import { AppAgentButton } from "@/components/app-agent-button";

mock.module("server-only", () => ({}));
const { requireAuth } = await import("@/lib/auth");

test("documented API and SDK imports resolve", () => {
  expect(publicRequest).toBe(request);
  for (const helper of [request, requireAuth, useEazo, AppAgentButton]) {
    expect(typeof helper).toBe("function");
  }
});
