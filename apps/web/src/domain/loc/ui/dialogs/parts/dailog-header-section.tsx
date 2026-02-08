import { DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Badge } from "@/shared/components/ui/badge";

interface DialogHeaderSectionProps {
  title: string;
  Icon: React.ElementType;
  count: number;
}

export function DialogHeaderSection({
  title,
  Icon,
  count,
}: DialogHeaderSectionProps) {
  return (
    <DialogHeader className="px-6 py-4 border-b bg-white shadow-sm z-10 shrink-0">
      <DialogTitle className="flex items-center justify-between text-lg">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-100 text-indigo-600">
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-slate-800">{title} 관리</span>
        </div>
        <Badge
          variant="secondary"
          className="font-normal bg-slate-100 text-slate-500"
        >
          총 {count}개
        </Badge>
      </DialogTitle>
    </DialogHeader>
  );
}
