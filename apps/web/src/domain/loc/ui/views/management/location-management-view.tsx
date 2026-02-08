"use client";

import React, { useState } from "react";
import { Printer, Settings, MapPin } from "lucide-react";
import {
  AppContent,
  Toolbar,
  ToolbarButton,
} from "@/shared/components/layout/app-content";
import { useLocationManagement } from "@/loc/hooks/use-location-management";
import { useCodeManagement } from "@/loc/hooks/use-code-managements";
import { Facility, Space } from "@/loc/model/types";

// 🟢 [수정] 모든 부품(Parts) 컴포넌트 경로를 ./parts/로 통일
import { LocationTreePanel } from "./parts/location-tree-panel";
import { FacilityDetailPanel } from "./parts/facility-detail-panel";
import { SpaceDetailPanel } from "./parts/space-detail-panel";

// 코드 생성 헬퍼
const generateCode = (prefix: string) => `${prefix}-${Date.now()}`;

export function LocationManagementView() {
  const { state, actions: locActions } = useLocationManagement();
  const {
    categories,
    types,
    functions,
    actions: codeActions,
  } = useCodeManagement();

  const [creationMode, setCreationMode] = useState<
    "facility" | "child" | "sibling" | null
  >(null);
  const [initialPayload, setInitialPayload] = useState<
    Partial<Facility> | Partial<Space>
  >({});
  const [isEditing, setIsEditing] = useState(false);

  // --- Handlers ---
  const handleCreateRequest = (mode: "facility" | "child" | "sibling") => {
    if (mode !== "facility" && !state.selectedNodeId) {
      alert("기준 노드를 선택해주세요.");
      return;
    }
    setCreationMode(mode);
    setIsEditing(true);

    const newCode =
      mode === "facility" ? generateCode("FAC") : generateCode("SPC");

    if (mode === "facility") {
      setInitialPayload({ type: "facility", is_active: true, code: newCode });
    } else {
      const selected = state.selectedData;
      let facilityId = 0;
      let parentId: number | null = null;

      if (selected) {
        if (selected.type === "facility") {
          facilityId = selected.id;
          parentId = null;
        } else {
          const s = selected as Space;
          facilityId = s.facility_id;
          parentId = mode === "child" ? s.id : s.parent_id;
        }
      }
      setInitialPayload({
        type: "space",
        is_active: true,
        code: newCode,
        facility_id: facilityId,
        parent_id: parentId,
      });
    }
  };

  const handleDeleteWrapper = async () => {
    if (creationMode) {
      setCreationMode(null);
      setIsEditing(false);
      return;
    }
    await locActions.handleDelete();
  };

  // --- Left Panel ---
  const renderLeftPanel = () => (
    <LocationTreePanel
      data={state.treeData}
      selectedId={state.selectedNodeId}
      filters={state.filters}
      filterOptions={{
        categories: categories || [],
        functions: functions || [],
        facilities: state.facilities || [],
      }}
      onFilterChange={locActions.setFilter}
      onSearch={locActions.setSearchTerm}
      onSelect={(id) => {
        locActions.handleSelectNode(id);
        setCreationMode(null);
        setIsEditing(false);
      }}
      onCreateRoot={() => handleCreateRequest("facility")}
      onCreateChild={(parentIdStr) => {
        locActions.handleSelectNode(parentIdStr);
        setTimeout(() => handleCreateRequest("child"), 0);
      }}
      onEdit={(id) => {
        locActions.handleSelectNode(id);
        setCreationMode(null);
        setIsEditing(true);
      }}
      onDelete={() => handleDeleteWrapper()}
    />
  );

  // --- Right Panel ---
  const renderRightPanel = () => {
    if (!creationMode && !state.selectedData) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50/30">
          <MapPin className="h-16 w-16 text-slate-200 mb-6" />
          <h3 className="text-lg font-semibold text-slate-600">
            위치 관리 시작하기
          </h3>
        </div>
      );
    }

    const isFacility =
      creationMode === "facility" ||
      (!creationMode && state.selectedData?.type === "facility");
    const mode = creationMode ? "create" : isEditing ? "edit" : "view";
    const data = creationMode ? initialPayload : state.selectedData;
    const cancelAction = creationMode
      ? () => {
          setCreationMode(null);
          setIsEditing(false);
        }
      : () => setIsEditing(false);

    const onSave = async (saveData: Facility | Space) => {
      if (creationMode) {
        if (creationMode === "facility")
          await locActions.addFacility(saveData as Facility);
        else await locActions.addSpace(saveData as Space);
        setCreationMode(null);
      } else {
        if (saveData.type === "facility")
          await locActions.updateFacility(saveData.id, saveData as Facility);
        else await locActions.updateSpace(saveData.id, saveData as Space);
        setIsEditing(false);
      }
    };

    const categoryActionsProp = {
      add: codeActions.addCategory,
      update: codeActions.updateCategory,
      delete: codeActions.deleteCategory,
    };
    const typeActionsProp = {
      add: codeActions.addType,
      update: codeActions.updateType,
      delete: codeActions.deleteType,
    };
    const functionActionsProp = {
      add: codeActions.addFunction,
      update: codeActions.updateFunction,
      delete: codeActions.deleteFunction,
    };

    if (isFacility) {
      return (
        <FacilityDetailPanel
          mode={mode}
          facility={data as Partial<Facility>}
          onSave={onSave}
          onCancel={cancelAction}
          onEdit={() => setIsEditing(true)}
          onDelete={handleDeleteWrapper}
          categories={categories || []}
          categoryActions={categoryActionsProp}
        />
      );
    } else {
      return (
        <SpaceDetailPanel
          mode={mode}
          space={data as Partial<Space>}
          ancestors={creationMode ? [] : undefined}
          onSave={onSave}
          onCancel={cancelAction}
          onEdit={() => setIsEditing(true)}
          onDelete={handleDeleteWrapper}
          types={types || []}
          typeActions={typeActionsProp}
          functions={functions || []}
          functionActions={functionActionsProp}
        />
      );
    }
  };

  return (
    <AppContent
      title="위치/공간 관리"
      toolbar={
        <Toolbar>
          <ToolbarButton icon={Printer} title="출력" />
          <ToolbarButton icon={Settings} title="설정" />
        </Toolbar>
      }
      leftPanel={renderLeftPanel()}
      rightPanel={renderRightPanel()}
    />
  );
}
