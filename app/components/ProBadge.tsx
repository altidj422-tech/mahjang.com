export default function ProBadge({ small }: { small?: boolean }) {
  return (
    <span
      className={"inline-flex items-center font-display rounded-md " + (small ? "text-[10px] px-1.5 py-0.5" : "text-[11px] px-2 py-0.5")}
      style={{
        background: "linear-gradient(180deg, #f1c876 0%, #d4a04a 100%)",
        color: "#1a1206",
        boxShadow: "0 0 12px rgba(241, 200, 118, 0.4)",
      }}
    >
      PRO
    </span>
  );
}
