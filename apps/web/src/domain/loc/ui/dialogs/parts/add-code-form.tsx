import { Plus, Settings2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { CodeInputState } from "@/loc/hooks/use-code-dialog-logic";

interface AddCodeFormProps {
  isAdding: boolean;
  newItem: CodeInputState; // 훅의 newItem 타입
  isLoading: boolean;
  validators?: {
    isCodeError: (code: string) => boolean;
    isNameError: (name: string) => boolean;
  };
  setIsAdding: (val: boolean) => void;
  setNewItem: (val: CodeInputState) => void;
  onAdd: () => void;
}

export function AddCodeForm({
  isAdding,
  setIsAdding,
  newItem,
  setNewItem,
  onAdd,
  isLoading,
}: AddCodeFormProps) {
  if (!isAdding) {
    return (
      <Button
        variant="outline"
        onClick={() => setIsAdding(true)}
        className="w-full bg-white border-dashed border-slate-300 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 h-10 text-xs shadow-sm"
      >
        <Plus className="h-3.5 w-3.5 mr-1.5" />
        새로운 항목 추가
      </Button>
    );
  }

  return (
    <div className="bg-white border rounded-xl p-4 shadow-md animate-in slide-in-from-bottom-2 fade-in duration-200">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-dashed">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
          <Settings2 className="h-3 w-3" /> 새 항목 작성
        </span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Input
            placeholder="CODE"
            value={newItem.code}
            onChange={(e) =>
              setNewItem({ ...newItem, code: e.target.value.toUpperCase() })
            }
            className="h-8 w-24 text-xs font-mono uppercase bg-slate-50"
            disabled={isLoading}
          />
          <Input
            placeholder="명칭"
            value={newItem.name}
            onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            className="h-8 flex-1 text-xs bg-slate-50"
            disabled={isLoading}
          />
        </div>
        <div className="flex gap-2 items-center">
          <div className="w-24 shrink-0 flex justify-center gap-2 items-center border rounded h-8 bg-slate-50 px-2">
            <span className="text-[10px] text-slate-500">사용</span>
            <Switch
              checked={newItem.is_active}
              onCheckedChange={(v) => setNewItem({ ...newItem, is_active: v })}
              className="scale-75"
              disabled={isLoading}
            />
          </div>
          <Input
            placeholder="설명 (선택사항)"
            value={newItem.description}
            onChange={(e) =>
              setNewItem({ ...newItem, description: e.target.value })
            }
            onKeyDown={(e) => e.key === "Enter" && onAdd()}
            className="h-8 flex-1 text-xs bg-slate-50"
            disabled={isLoading}
          />
          <div className="flex gap-1 ml-1">
            <Button
              variant="ghost"
              onClick={() => setIsAdding(false)}
              disabled={isLoading}
              className="h-8 text-xs hover:bg-slate-100 px-2 text-slate-500"
            >
              취소
            </Button>
            <Button
              onClick={onAdd}
              disabled={
                isLoading || !newItem.name.trim() || !newItem.code.trim()
              }
              className="h-8 text-xs bg-indigo-600 text-white px-3 shadow-sm hover:bg-indigo-700"
            >
              등록
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
