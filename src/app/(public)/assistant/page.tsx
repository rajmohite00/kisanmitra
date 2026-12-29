import { AssistantChat } from "@frontend/features/assistant/components/assistant-chat";

export default function AssistantPage() {
  const configured = Boolean(
    process.env.AI_API_KEY?.trim() && process.env.AI_MODEL?.trim(),
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <AssistantChat configured={configured} />
    </div>
  );
}
