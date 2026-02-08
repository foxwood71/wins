import { Edit2, Trash2, Check, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import {
  BaseCodeType,
  CodeInputState,
} from "@/loc/hooks/use-code-dialog-logic";

interface CodeItemCardProps<T extends BaseCodeType> {
  item: T;
  isEditing: boolean;
  editState: CodeInputState; // 훅의 editItem 타입 (유연하게 처리)
  setEditState: (val: CodeInputState) => void;
  validators: { isCodeError: (code: string) => boolean };
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
}

export function CodeItemCard<T extends BaseCodeType>({
  item,
  isEditing,
  editState,
  setEditState,
  validators,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: CodeItemCardProps<T>) {
  return (
    <div
      className={cn(
        "relative transition-all duration-200 rounded-xl border shadow-sm",
        isEditing
          ? "bg-white border-indigo-500 ring-1 ring-indigo-500/20 p-4 z-10 shadow-md"
          : "group bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md p-3 px-5",
      )}
    >
      {isEditing ? (
        /* --- 수정 모드 --- */
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <div className="w-24 shrink-0 space-y-1">
              <label className="text-[10px] text-slate-400 font-medium ml-1">
                코드
              </label>
              <Input
                value={editState.code}
                onChange={(e) =>
                  setEditState({
                    ...editState,
                    code: e.target.value.toUpperCase(),
                  })
                }
                className={cn(
                  "h-8 text-xs font-mono uppercase bg-slate-50",
                  validators.isCodeError(editState.code) && "border-red-500",
                )}
              />
            </div>
            <div className="flex-1 space-y-1">
              <label className="text-[10px] text-slate-400 font-medium ml-1">
                명칭
              </label>
              <Input
                value={editState.name}
                onChange={(e) =>
                  setEditState({ ...editState, name: e.target.value })
                }
                className="h-8 text-xs bg-slate-50"
                autoFocus
              />
            </div>
          </div>

          <div className="flex gap-2 items-center">
            <Switch
              checked={editState.is_active}
              onCheckedChange={(v) =>
                setEditState({ ...editState, is_active: v })
              }
              className="scale-75"
            />
            <Input
              value={editState.description}
              onChange={(e) =>
                setEditState({ ...editState, description: e.target.value })
              }
              className="h-8 flex-1 text-xs bg-slate-50"
              placeholder="설명"
              onKeyDown={(e) => e.key === "Enter" && onSaveEdit()}
            />
            <Button
              size="sm"
              onClick={onSaveEdit}
              className="h-7 text-xs bg-indigo-600 shrink-0"
            >
              <Check className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onCancelEdit}
              className="h-7 text-xs shrink-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ) : (
        /* --- 조회 모드 --- */
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <Badge
                variant="outline"
                className="w-20 justify-center bg-slate-50 text-slate-600 border-slate-200 font-mono text-[10px] h-6 shadow-sm"
              >
                {item.code}
              </Badge>
              <span className="font-bold text-slate-700 text-sm truncate">
                {item.name}
              </span>
            </div>
            <div className="flex items-center gap-3 pl-1">
              <div className="flex items-center gap-1.5 w-20 justify-center">
                <div
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    item.is_active ? "bg-emerald-500" : "bg-slate-300",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    item.is_active ? "text-emerald-700" : "text-slate-400",
                  )}
                >
                  {item.is_active ? "사용 중" : "중지됨"}
                </span>
              </div>
              <span className="text-xs text-slate-400 truncate max-w-[300px] border-l pl-3 border-slate-100">
                {item.description || "-"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-1/2 -translate-y-1/2 bg-white pl-2 rounded-l-xl">
            <Button
              size="icon"
              variant="ghost"
              onClick={onStartEdit}
              className="h-8 w-8 text-slate-400 hover:text-indigo-600 rounded-lg"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={onDelete}
              className="h-8 w-8 text-slate-400 hover:text-red-600 rounded-lg"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
