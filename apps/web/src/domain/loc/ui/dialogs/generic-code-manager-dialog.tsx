"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Ban } from "lucide-react";
import {
  BaseCodeType,
  useCodeDialogLogic,
} from "@/loc/hooks/use-code-dialog-logic";

// 👇 서브 컴포넌트들 (가독성을 위해 아래쪽에 정의하거나 별도 파일로 분리 가능)
import { DialogHeaderSection } from "./parts/dailog-header-section";
import { ListHeaderSection } from "./parts/list-header-section";
import { CodeItemCard } from "./parts/code-item-card";
import { AddCodeForm } from "./parts/add-code-form";

interface GenericCodeManagerDialogProps<T extends BaseCodeType> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  icon: React.ElementType;
  data: T[];
  onAdd: (data: Partial<T>) => Promise<void>;
  onUpdate: (id: number, data: Partial<T>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onRefresh: () => void;
}

export function GenericCodeManagerDialog<T extends BaseCodeType>({
  open,
  onOpenChange,
  title,
  icon: Icon,
  data,
  onAdd,
  onUpdate,
  onDelete,
  onRefresh,
}: GenericCodeManagerDialogProps<T>) {
  // 🟢 훅 사용 (로직은 여기서 모두 처리)
  const { state, setters, handlers, validators } = useCodeDialogLogic(open, {
    onAdd,
    onUpdate,
    onDelete,
    onRefresh,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden gap-0 bg-slate-50 flex flex-col max-h-[90vh]">
        {/* 1. 상단 타이틀 영역 */}
        <DialogHeaderSection title={title} Icon={Icon} count={data.length} />

        {/* 2. 리스트 헤더 (CODE / 명칭 / 관리) */}
        <ListHeaderSection />

        {/* 3. 데이터 리스트 영역 */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 min-h-0 space-y-3">
          {data.map((item) => (
            <CodeItemCard
              key={item.id}
              item={item}
              isEditing={state.editingId === item.id}
              editState={state.editItem}
              setEditState={setters.setEditItem}
              validators={validators}
              onStartEdit={() => handlers.startEdit(item)}
              onSaveEdit={handlers.handleSaveEdit}
              onCancelEdit={handlers.cancelEdit}
              onDelete={() => handlers.handleDelete(item.id)}
            />
          ))}
        </div>

        {/* 4. 하단 추가 폼 & 푸터 */}
        <div className="shrink-0 bg-slate-50 border-t z-20">
          <div className="p-3">
            <AddCodeForm
              isAdding={state.isAdding}
              setIsAdding={setters.setIsAdding}
              newItem={state.newItem}
              setNewItem={setters.setNewItem}
              onAdd={handlers.handleAdd}
              validators={validators}
              isLoading={state.isLoading}
            />
          </div>

          <DialogFooter className="px-4 pb-4 pt-0 bg-transparent sm:justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-24 bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
            >
              <Ban className="h-3.5 w-3.5 mr-1.5" />
              닫기
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
