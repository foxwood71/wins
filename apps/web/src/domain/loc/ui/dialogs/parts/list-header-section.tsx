import { ListFilter } from "lucide-react";

export function ListHeaderSection() {
  return (
    <div className="px-4 mt-4 shrink-0">
      <div className="flex items-center px-5 py-3 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="w-24 pl-1">
          <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
            <ListFilter className="h-3 w-3" /> CODE
          </div>
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-bold text-slate-600">
            명칭 / 설명
          </div>
        </div>
        <div className="w-16 text-center text-[11px] font-bold text-slate-600">
          관리
        </div>
      </div>
    </div>
  );
}
