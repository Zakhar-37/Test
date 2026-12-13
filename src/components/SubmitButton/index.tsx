import { useFormStatus } from "react-dom";
import type { ButtonHTMLAttributes } from "react";

export const SubmitButton = ({
  children = "Dispatch Incident",
  disabled,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition ${className}`}
      {...rest}
    >
      {pending ? "Dispatching..." : children}
    </button>
  );
};
