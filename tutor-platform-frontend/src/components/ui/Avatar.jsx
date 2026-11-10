import { getFileUrl } from "../../services/api";
import { cn } from "../../utils/cn";

/**
 * User avatar – shows passport photo when passport_url exists, otherwise capitalized initials.
 */
export default function Avatar({ user, size = "md", className, onClick }) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-xl",
    xl: "h-24 w-24 text-3xl",
  };

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  const src = user?.passport_url ? getFileUrl(user.passport_url) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full flex items-center justify-center font-semibold text-white bg-[var(--color-primary)] overflow-hidden shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-primary)]",
        sizes[size],
        className,
      )}
      title={user?.full_name || "Profile"}
    >
      {src ? (
        <img
          src={src}
          alt={user?.full_name || "Avatar"}
          className="h-full w-full object-cover"
          onError={(e) => {
            // Hide broken image so initials show
            e.currentTarget.style.display = "none";
            const sibling = e.currentTarget.nextElementSibling;
            if (sibling) sibling.classList.remove("hidden");
          }}
        />
      ) : null}
      <span className={src ? "hidden" : ""}>{initials}</span>
    </button>
  );
}
