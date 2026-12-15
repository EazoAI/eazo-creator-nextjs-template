"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useEazo } from "@eazo/sdk/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { canSendAppAgentAction, sendAppAgentAction } from "@/lib/api";

interface AppAgentButtonProps {
  message: string;
  children: ReactNode;
  className?: string;
}

export function AppAgentButton(props: AppAgentButtonProps) {
  const userId = useEazo(state => state.auth.user?.id);
  return <CreatorAction key={userId} {...props} />;
}

function CreatorAction({ message, children, className }: AppAgentButtonProps) {
  const { t } = useTranslation();
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "accepted" | "failed">("idle");
  const prompt = message.trim();

  useEffect(() => {
    let mounted = true;
    void canSendAppAgentAction().then(value => {
      if (mounted) setAvailable(value);
    });
    return () => { mounted = false; };
  }, []);

  if (!available || !prompt || [...prompt].length > 2000) return null;

  async function send() {
    setStatus("sending");
    try {
      await sendAppAgentAction(prompt);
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
