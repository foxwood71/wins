"use client";

import React, { useState, useEffect } from "react";
import { Factory, Settings, MapPin } from "lucide-react";
import {
  DetailPanel,
  FormGrid,
  FormField,
  FormSectionHeader,
  FormSelectWithTool,
} from "@/shared/components/layout/app-content";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Facility, FacilityCategory } from "@/loc/model/types";
import { FacilityCategoryManagerDialog } from "@/loc/ui/dialogs/facility-category-manager-dialog"; // 경로 확인 필요
// 🟢 공통 모듈 임포트
import { DetailStatusRow, DetailDescriptionField } from "./detail-panel-common";

interface FacilityDetailPanelProps {
  facility?: Partial<Facility>;
  mode?: "create" | "view" | "edit";
  onEdit?: () => void;
  onSave: (data: Facility) => void;
  onCancel: () => void;
  onDelete?: () => void;
  categories: FacilityCategory[];
  categoryActions: {
    add: (data: Partial<FacilityCategory>) => Promise<void>;
    update: (id: number, data: Partial<FacilityCategory>) => Promise<void>;
    delete: (id: number) => Promise<void>;
  };
}

export function FacilityDetailPanel({
  facility = {},
  mode = "view",
  onEdit,
  onSave,
  onCancel,
  onDelete,
  categories = [],
  categoryActions,
}: FacilityDetailPanelProps) {
  const [data, setData] = useState<Partial<Facility>>(facility);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);

  useEffect(() => {
    setData(facility);
  }, [facility]);

  const isEditable = mode === "create" || mode === "edit";
  const isCreating = mode === "create";

  return (
    <>
      <DetailPanel
        icon={Factory}
        title={data.name || (isCreating ? "새 시설 등록" : "시설 정보")}
        subTitle={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-slate-600">
              {data.code || "AUTO"}
            </Badge>
            {data.category_info && (
              <Badge
                variant="secondary"
                className="bg-slate-100 text-slate-700"
              >
                {data.category_info.name}
              </Badge>
            )}
          </div>
        }
        mode={isEditable ? "edit" : "view"}
        onEdit={isCreating ? undefined : onEdit}
        onCancel={() => {
          setData(facility);
          onCancel();
        }}
        onSave={() => onSave(data as Facility)}
        // onDelete={!isCreating ? onDelete : undefined}
      >
        <FormGrid className="grid-cols-1 gap-6">
          <FormSectionHeader title="기본 정보" icon={Settings} />
          <FormGrid className="grid-cols-2">
            <FormField label="시설 명칭 *">
              <Input
                value={data.name || ""}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                disabled={!isEditable}
                autoFocus={isCreating}
              />
            </FormField>

            <FormField label="시설 코드 *">
              <Input
                value={data.code || ""}
                onChange={(e) =>
                  setData({ ...data, code: e.target.value.toUpperCase() })
                }
                disabled={!isEditable}
                placeholder="자동 생성"
              />
            </FormField>

            <FormField label="시설 분류">
              <FormSelectWithTool
                value={String(data.category_id || "")}
                options={categories.map((c) => ({
                  label: c.name,
                  value: String(c.id),
                }))}
                disabled={!isEditable}
                onValueChange={(val) => {
                  const newId = Number(val);
                  const info = categories.find((c) => c.id === newId);
                  setData({ ...data, category_id: newId, category_info: info });
                }}
                showTool={isEditable}
                onToolClick={() => setIsCategoryManagerOpen(true)}
                // toolLabel="분류 관리"
              />
            </FormField>

            {/* 🟢 공통 컴포넌트: 운영 상태 */}
            <DetailStatusRow
              label="운영 상태"
              isActive={!!data.is_active}
              onChange={(v) => setData({ ...data, is_active: v })}
              isEditable={isEditable}
            />
          </FormGrid>

          <FormSectionHeader title="위치 및 상세" icon={MapPin} />
          <FormGrid className="grid-cols-1">
            <FormField label="주소">
              <Input
                value={data.address || ""}
                onChange={(e) => setData({ ...data, address: e.target.value })}
                disabled={!isEditable}
              />
            </FormField>

            {/* 🟢 공통 컴포넌트: 설명 */}
            <DetailDescriptionField
              value={data.description}
              onChange={(v) => setData({ ...data, description: v })}
              isEditable={isEditable}
            />
          </FormGrid>
        </FormGrid>
      </DetailPanel>

      <FacilityCategoryManagerDialog
        open={isCategoryManagerOpen}
        onOpenChange={setIsCategoryManagerOpen}
        categories={categories}
        onAdd={categoryActions.add}
        onDelete={categoryActions.delete}
        onRefresh={() => {}}
        onUpdate={categoryActions.update}
      />
    </>
  );
}
