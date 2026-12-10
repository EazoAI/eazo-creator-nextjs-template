import * as sdk from "@eazo/sdk";

interface AgentActions {
  isAvailable(): Promise<boolean>;
  submit(input: { message: string; eventId: string }): Promise<{ status: "accepted"; eventId: string }>;
}

// Template checkouts using an SDK from before App actions simply hide the control.
const agentActions = Reflect.get(sdk, "agentActions") as AgentActions | undefined;

export async function canSendAppAgentAction(): Promise<boolean> {
  return (await agentActions?.isAvailable()) ?? false;
}

export async function sendAppAgentAction(message: string): Promise<void> {
  if (!agentActions) throw new Error("App actions are unavailable");
  await agentActions.submit({ message, eventId: crypto.randomUUID() });
}
