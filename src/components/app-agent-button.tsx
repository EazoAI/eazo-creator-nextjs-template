"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useEazo } from "@eazo/sdk/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { canSendAppAgentAction, sendAppAgentAction } from "@/lib/api";

interface AppAgentButtonProps {
  message: string;
  context?: string;
  children: ReactNode;
  className?: string;
}

export function AppAgentButton(props: AppAgentButtonProps) {
  const userId = useEazo(state => state.auth.user?.id);
  return <UserAction key={JSON.stringify([userId, props.context !== undefined])} {...props} />;
}

function UserAction({ message, context, children, className }: AppAgentButtonProps) {
  const { t } = useTranslation();
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "accepted" | "failed">("idle");
  const prompt = message.trim();

  const requireContext = context !== undefined;
  useEffect(() => {
    let mounted = true;
    void canSendAppAgentAction(requireContext).then(value => {
      if (mounted) setAvailable(value);
    });
    return () => { mounted = false; };
  }, [requireContext]);

  if (!available || !prompt || [...prompt].length > 2000 || (context && [...context].length > 8000)) return null;

  async function send() {
    setStatus("sending");
    try {
      await sendAppAgentAction(prompt, context);
      setStatus("accepted");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Button type="button" className={className} disabled={status === "sending"} onClick={send}>
        {status === "sending" ? t("appAgentAction.sending") : children}
      </Button>
      <div role="status" className="text-sm">
        {status === "accepted" && t("appAgentAction.accepted")}
        {status === "failed" && t("appAgentAction.failed")}
      </div>
    </div>
  );
}
