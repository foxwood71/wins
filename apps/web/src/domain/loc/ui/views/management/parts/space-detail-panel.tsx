"use client";

import React, { useState, useEffect } from "react";
import { MapPin, Settings, Maximize, ChevronRight, Tag } from "lucide-react";
import {
  DetailPanel,
  FormGrid,
  FormField,
  FormSectionHeader,
  FormSelectWithTool,
} from "@/shared/components/layout/app-content";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import { Space, SpaceFunction, SpaceType } from "@/loc/model/types";
// 경로 확인 필요 (이전에 리팩토링한 다이얼로그)
import { SpaceFunctionManagerDialog } from "@/loc/ui/dialogs/space-function-manager-dialog";
import { SpaceTypeManagerDialog } from "@/loc/ui/dialogs/space-type-manager-dialog";
// 🟢 공통 모듈 임포트
import { DetailStatusRow, DetailDescriptionField } from "./detail-panel-common";

interface SpaceDetailPanelProps {
  space?: Partial<Space>;
  ancestors?: Space[];
  mode?: "create" | "view" | "edit";
  onEdit?: () => void;
  onSave: (data: Space) => void;
  onCancel: () => void;
  onDelete?: () => void;
  types: SpaceType[];
  typeActions: {
    add: (data: Partial<SpaceType>) => Promise<void>;
    update: (id: number, data: Partial<SpaceType>) => Promise<void>;
    delete: (id: number) => Promise<void>;
  };
  functions: SpaceFunction[];
  functionActions: {
    add: (data: Partial<SpaceFunction>) => Promise<void>;
    update: (id: number, data: Partial<SpaceFunction>) => Promise<void>;
    delete: (id: number) => Promise<void>;
  };
}

export function SpaceDetailPanel({
  space = {},
  ancestors = [],
  mode = "view",
  onEdit,
  onSave,
  onCancel,
  onDelete,
  types,
  typeActions,
  functions,
  functionActions,
}: SpaceDetailPanelProps) {
  const [data, setData] = useState<Partial<Space>>(space);
  const [isFuncManagerOpen, setIsFuncManagerOpen] = useState(false);
  const [isTypeManagerOpen, setIsTypeManagerOpen] = useState(false);

  useEffect(() => {
    setData(space);
  }, [space]);

  const isEditable = mode === "create" || mode === "edit";
  const isCreating = mode === "create";

  return (
    <>
      <DetailPanel
        icon={MapPin}
        title={data.name || (isCreating ? "새 공간 등록" : "공간 정보")}
        subTitle={
          <div className="flex items-center flex-wrap gap-2 text-sm">
            <Badge variant="outline" className="font-mono text-slate-600">
              {data.code || "AUTO"}
            </Badge>
            <span className="text-slate-300 h-3 border-l border-slate-300 mx-1"></span>
            {ancestors.map((anc, index) => (
              <div key={anc.id} className="flex items-center">
                <span
                  className={cn(
                    "text-xs",
                    index === 0
                      ? "text-slate-700 font-medium"
                      : "text-slate-500",
                  )}
                >
                  {anc.name}
                </span>
                <ChevronRight className="h-3 w-3 text-slate-300 mx-1" />
              </div>
            ))}
            {data.function_info && (
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1 ml-1">
                <Tag className="h-3 w-3" />
                {data.function_info.name}
              </Badge>
            )}
          </div>
        }
        mode={isEditable ? "edit" : "view"}
        onEdit={isCreating ? undefined : onEdit}
        onCancel={() => {
          setData(space);
          onCancel();
        }}
        onSave={() => onSave(data as Space)}
        // onDelete={!isCreating ? onDelete : undefined}
      >
        <FormGrid>
          <FormSectionHeader title="공간 정보" icon={Settings} />
          <FormField label="명칭 *">
            <Input
              value={data.name || ""}
              onChange={(e) => setData({ ...data, name: e.target.value })}
              disabled={!isEditable}
              autoFocus={isCreating}
            />
          </FormField>

          <FormField label="관리 코드 *">
            <Input
              value={data.code || ""}
              onChange={(e) =>
                setData({ ...data, code: e.target.value.toUpperCase() })
              }
              disabled={!isEditable}
              placeholder="자동 생성"
              className={cn(!isEditable && "bg-slate-100/50 font-mono")}
            />
          </FormField>

          {/* 🟢 공통 컴포넌트: 운영 상태 */}
          <DetailStatusRow
            label="운영 상태"
            isActive={!!data.is_active}
            onChange={(v) => setData({ ...data, is_active: v })}
            isEditable={isEditable}
          />

          <FormSelectWithTool
            label="기능 역할"
            // 🟢 [수정] space_function_id 사용 (types.ts 일치)
            value={String(data.space_function_id || "none")}
            options={[
              { label: "선택 안함", value: "none" },
              ...functions.map((f) => ({ label: f.name, value: String(f.id) })),
            ]}
            disabled={!isEditable}
            onValueChange={(v) => {
              if (v === "none") {
                setData({
                  ...data,
                  space_function_id: null,
                  function_info: undefined,
                });
              } else {
                const newId = Number(v);
                const info = functions.find((f) => f.id === newId);
                setData({
                  ...data,
                  space_function_id: newId,
                  function_info: info,
                });
              }
            }}
            showTool={isEditable}
            onToolClick={() => setIsFuncManagerOpen(true)}
            // toolLabel="기능 관리"
          />

          <FormSectionHeader title="상세 속성" icon={Maximize} />
          <FormSelectWithTool
            label="공간 유형"
            // 🟢 [수정] space_type_id 사용 (types.ts 일치)
            value={String(data.space_type_id || "none")}
            options={[
              { label: "선택 안함", value: "none" },
              ...types.map((t) => ({ label: t.name, value: String(t.id) })),
            ]}
            disabled={!isEditable}
            onValueChange={(v) => {
              if (v === "none") {
                setData({ ...data, space_type_id: null, type_info: undefined });
              } else {
                const newId = Number(v);
                const info = types.find((t) => t.id === newId);
                setData({ ...data, space_type_id: newId, type_info: info });
              }
            }}
            showTool={isEditable}
            onToolClick={() => setIsTypeManagerOpen(true)}
            // toolLabel="유형 관리"
          />

          <FormField label="면적 (m²)">
            <div className="relative">
              <Input
                type="number"
                value={data.area_size || 0}
                onChange={(e) =>
                  setData({ ...data, area_size: Number(e.target.value) })
                }
                disabled={!isEditable}
                className="pr-8"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400">
                m²
              </span>
            </div>
          </FormField>

          {/* 🟢 공통 컴포넌트: 통제 구역 (danger 모드) */}
          <DetailStatusRow
            label="통제 구역"
            isActive={!!data.is_restricted}
            onChange={(v) => setData({ ...data, is_restricted: v })}
            isEditable={isEditable}
            activeText="통제 구역"
            inactiveText="일반 구역"
            dangerMode={true}
          />

          <FormGrid className="grid-cols-1">
            {/* 🟢 공통 컴포넌트: 설명 */}
            <DetailDescriptionField
              value={data.description}
              onChange={(v) => setData({ ...data, description: v })}
              isEditable={isEditable}
            />
          </FormGrid>
        </FormGrid>
      </DetailPanel>

      <SpaceFunctionManagerDialog
        open={isFuncManagerOpen}
        onOpenChange={setIsFuncManagerOpen}
        functions={functions}
        onAdd={functionActions.add}
        onDelete={functionActions.delete}
        onRefresh={() => {}}
        onUpdate={functionActions.update}
      />
      <SpaceTypeManagerDialog
        open={isTypeManagerOpen}
        onOpenChange={setIsTypeManagerOpen}
        types={types}
        onAdd={typeActions.add}
        onDelete={typeActions.delete}
        onRefresh={() => {}}
        onUpdate={typeActions.update}
      />
    </>
  );
}
