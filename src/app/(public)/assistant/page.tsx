import { Suspense } from "react";
import { AssistantChat } from "@frontend/features/assistant/components/assistant-chat";

export default function AssistantPage() {
  const configured = Boolean(
    process.env.AI_API_KEY?.trim() && process.env.AI_MODEL?.trim(),
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-3 py-3 sm:px-6 sm:py-5">
      <Suspense fallback={<div className="km-skeleton h-[70vh] rounded-2xl" />}>
        <AssistantChat configured={configured} />
      </Suspense>
    </div>
  );
}
