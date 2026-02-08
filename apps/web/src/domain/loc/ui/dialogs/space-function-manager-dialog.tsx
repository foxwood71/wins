"use client";

import { Settings2 } from "lucide-react";
import { SpaceFunction } from "@/loc/model/types"; // 경로 확인 필요
import { GenericCodeManagerDialog } from "@/loc/ui/dialogs/generic-code-manager-dialog";

interface SpaceFunctionManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  functions: SpaceFunction[];
  onAdd: (data: Partial<SpaceFunction>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onUpdate: (id: number, data: Partial<SpaceFunction>) => Promise<void>;
  onRefresh: () => void;
}

export function SpaceFunctionManagerDialog({
  open,
  onOpenChange,
  functions,
  onAdd,
  onUpdate,
  onDelete,
  onRefresh,
}: SpaceFunctionManagerDialogProps) {
  return (
    <GenericCodeManagerDialog
      title="공간 기능"
      icon={Settings2}
      open={open}
      onOpenChange={onOpenChange}
      data={functions}
      onAdd={onAdd}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onRefresh={onRefresh}
    />
  );
}
