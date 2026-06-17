type FormErrorSummaryProps = {
  messages: string[];

  title?: string;
};

export function FormErrorSummary({
  messages,
  title = "Form belum dapat disimpan",
}: FormErrorSummaryProps) {
  const uniqueMessages = Array.from(
    new Set(messages.map((message) => message.trim()).filter(Boolean)),
  );

  if (uniqueMessages.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border border-red-200 bg-red-50 p-4"
    >
      <p className="text-sm font-semibold text-red-950">{title}</p>

      {uniqueMessages.length === 1 ? (
        <p className="mt-1 text-sm leading-6 text-red-800">
          {uniqueMessages[0]}
        </p>
      ) : (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-red-800">
          {uniqueMessages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
