import { Skeleton } from "./skeleton";
import { Card, CardContent, CardHeader } from "./card";

export function MetricCardSkeleton() {
  return (
    <Card className="p-3 max-h-24 flex flex-col justify-center">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-3 rounded-full" />
      </CardHeader>
      <CardContent className="pt-1.5 px-0 pb-0">
        <Skeleton className="h-7 w-24 mb-1" />
        <Skeleton className="h-3 w-32" />
      </CardContent>
    </Card>
  );
}

export function TableRowSkeleton() {
  return (
    <>
      <td className="p-4"><Skeleton className="h-4 w-20" /></td>
      <td className="p-4"><Skeleton className="h-4 w-24" /></td>
      <td className="p-4"><Skeleton className="h-4 w-32" /></td>
      <td className="p-4 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
      <td className="p-4 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
      <td className="p-4 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
      <td className="p-4"><Skeleton className="h-6 w-20" /></td>
      <td className="p-4"><Skeleton className="h-6 w-16" /></td>
    </>
  );
}
