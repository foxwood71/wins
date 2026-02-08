"use client";

import { Layers } from "lucide-react";
import { SpaceType } from "@/loc/model/types"; // 경로 확인 필요
import { GenericCodeManagerDialog } from "@/loc/ui/dialogs/generic-code-manager-dialog";

interface SpaceTypeManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  types: SpaceType[];
  onAdd: (data: Partial<SpaceType>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onUpdate: (id: number, data: Partial<SpaceType>) => Promise<void>;
  onRefresh: () => void;
}

export function SpaceTypeManagerDialog({
  open,
  onOpenChange,
  types,
  onAdd,
  onUpdate,
  onDelete,
  onRefresh,
}: SpaceTypeManagerDialogProps) {
  return (
    <GenericCodeManagerDialog
      title="공간 유형"
      icon={Layers}
      open={open}
      onOpenChange={onOpenChange}
      data={types}
      onAdd={onAdd}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onRefresh={onRefresh}
    />
  );
}
