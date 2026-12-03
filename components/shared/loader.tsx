import { LoaderCircle } from "lucide-react";
import { cn } from "cn";

export function Loader({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden="true" className={cn("size-4 animate-spin motion-reduce:animate-none", className)} />;
}
