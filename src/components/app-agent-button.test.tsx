import { expect, mock, spyOn, test } from "bun:test";
import { Window } from "happy-dom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { agentActions } from "@eazo/sdk";
import "@/i18n";
import { AppAgentButton } from "./app-agent-button";

test("sends the current selection without rendering model data", async () => {
  const browser = new Window({ url: "https://example.test" });
  const host = browser.document.createElement("div");
  Object.assign(globalThis, { HTMLElement: browser.HTMLElement, Element: browser.Element, Node: browser.Node, window: browser, document: browser.document, IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(host);
  const available = spyOn(agentActions, "isAvailable").mockResolvedValue(true);
  const submit = spyOn(agentActions, "submit").mockImplementation(async ({ eventId }) => ({ status: "accepted" as const, eventId }));
  const render = (id: number) => act(async () => root.render(
    <AppAgentButton message="Research" context={JSON.stringify({ id })}>Start</AppAgentButton>,
  ));
  try {
    await render(123);
    await render(456);
    expect(available).toHaveBeenCalledWith({ requireContext: true });
    const button = host.querySelector("button");
    expect(button).not.toBeNull();
    await act(async () => { button?.click(); });
    expect(submit).toHaveBeenCalledWith({ eventId: expect.any(String), message: "Research", context: '{"id":456}' });
    expect(host.textContent).not.toContain("456");
  } finally {
    await act(async () => root.unmount());
    mock.restore();
    await browser.close();
    for (const key of ["HTMLElement", "Element", "Node", "window", "document", "IS_REACT_ACT_ENVIRONMENT"]) Reflect.deleteProperty(globalThis, key);
  }
});
