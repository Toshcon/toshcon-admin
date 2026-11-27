import { useId, type ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ChartCard({
  title,
  description,
  action,
  footer,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <Card className="min-w-0" role="region" aria-labelledby={titleId}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>
            <h2 id={titleId}>{title}</h2>
          </CardTitle>
          {action}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
      {footer && (
        <CardFooter className="text-xs text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
