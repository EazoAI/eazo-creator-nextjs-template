import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { agentActions } from "@eazo/sdk";
import { canSendAppAgentAction, sendAppAgentAction } from "./agent-actions";

afterEach(() => mock.restore());

test("only require a capable host when the button needs context", async () => {
  spyOn(agentActions, "isAvailable").mockImplementation(async options => !options?.requireContext);
  expect(await canSendAppAgentAction()).toBe(true);
  expect(await canSendAppAgentAction(true)).toBe(false);
});

test("keep context separate and omit it entirely for legacy messages", async () => {
  const submit = spyOn(agentActions, "submit").mockImplementation(async ({ eventId }) => ({ status: "accepted" as const, eventId }));
  await sendAppAgentAction("Research");
  await sendAppAgentAction("Research", "item 7");
  const [plain, rich] = submit.mock.calls.map(([args]) => args);
  expect(plain).not.toHaveProperty("context");
  expect(rich).toEqual({ message: "Research", context: "item 7", eventId: expect.any(String) });
  expect(plain.eventId).not.toBe(rich.eventId);
});
