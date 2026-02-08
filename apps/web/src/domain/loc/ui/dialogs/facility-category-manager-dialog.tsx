"use client";

import { Factory } from "lucide-react";
import { FacilityCategory } from "@/loc/model/types"; // 경로 확인 필요
import { GenericCodeManagerDialog } from "@/loc/ui/dialogs/generic-code-manager-dialog";

interface FacilityCategoryManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: FacilityCategory[];
  onAdd: (data: Partial<FacilityCategory>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onUpdate: (id: number, data: Partial<FacilityCategory>) => Promise<void>;
  onRefresh: () => void;
}

export function FacilityCategoryManagerDialog({
  open,
  onOpenChange,
  categories,
  onAdd,
  onUpdate,
  onDelete,
  onRefresh,
}: FacilityCategoryManagerDialogProps) {
  return (
    <GenericCodeManagerDialog
      title="시설 분류"
      icon={Factory}
      open={open}
      onOpenChange={onOpenChange}
      data={categories}
      onAdd={onAdd}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onRefresh={onRefresh}
    />
  );
}
