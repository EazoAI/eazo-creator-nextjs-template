import { agentActions } from "@eazo/sdk";

export async function canSendAppAgentAction(requireContext = false): Promise<boolean> {
  return agentActions.isAvailable({ requireContext });
}

export async function sendAppAgentAction(message: string, context?: string): Promise<void> {
  await agentActions.submit({
    message,
    eventId: crypto.randomUUID(),
    ...(context !== undefined && { context }),
  });
}
