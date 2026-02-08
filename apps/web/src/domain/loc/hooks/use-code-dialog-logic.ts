import { useState, useEffect, useCallback } from "react";

// 공통 데이터 타입 정의 (모든 코드 관리 데이터가 이 형태를 따름)
export interface BaseCodeType {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

// 입력 폼 상태 타입
export interface CodeInputState {
  code: string;
  name: string;
  description: string;
  is_active: boolean;
}

// 초기값
const INITIAL_INPUT_STATE: CodeInputState = {
  code: "",
  name: "",
  description: "",
  is_active: true,
};

const MAX_CODE_LEN = 20;
const MAX_NAME_LEN = 30;

export function useCodeDialogLogic<T extends BaseCodeType>(
  open: boolean, // 다이얼로그 열림 여부 (초기화 트리거용)
  actions: {
    onAdd: (data: Partial<T>) => Promise<void>;
    onUpdate: (id: number, data: Partial<T>) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
    onRefresh: () => void;
  },
) {
  // --- 상태 관리 (State) ---
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // 입력 폼 상태 (추가용 / 수정용 분리)
  const [newItem, setNewItem] = useState<CodeInputState>(INITIAL_INPUT_STATE);
  const [editItem, setEditItem] = useState<CodeInputState>(INITIAL_INPUT_STATE);

  // --- 유효성 검사 (Validation) ---
  const isCodeError = useCallback(
    (code: string) => code.length > MAX_CODE_LEN,
    [],
  );
  const isNameError = useCallback(
    (name: string) => name.length > MAX_NAME_LEN,
    [],
  );

  // --- 초기화 로직 (Reset) ---
  const resetNewForm = useCallback(() => {
    setNewItem(INITIAL_INPUT_STATE);
  }, []);

  const resetEditForm = useCallback(() => {
    setEditItem(INITIAL_INPUT_STATE);
    setEditingId(null);
  }, []);

  // 다이얼로그가 닫힐 때 모든 상태 초기화
  useEffect(() => {
    if (!open) {
      setIsAdding(false);
      resetNewForm();
      resetEditForm();
    }
  }, [open, resetNewForm, resetEditForm]);

  // --- 핸들러 (Handlers) ---

  // 1. 추가 (Create)
  const handleAdd = async () => {
    if (!newItem.name.trim() || !newItem.code.trim()) return;

    try {
      setIsLoading(true);
      await actions.onAdd({
        code: newItem.code.trim().toUpperCase(),
        name: newItem.name.trim(),
        description: newItem.description.trim(),
        is_active: newItem.is_active,
      } as unknown as Partial<T>);

      resetNewForm();
      setIsAdding(false); // 성공 후 입력창 닫기 (원하면 유지 가능)
    } catch (error) {
      const message = error instanceof Error ? error.message : "추가 실패";
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. 수정 모드 진입 (Start Edit)
  const startEdit = (item: T) => {
    setEditingId(item.id);
    setEditItem({
      code: item.code,
      name: item.name,
      description: item.description || "",
      is_active: item.is_active ?? true,
    });
    setIsAdding(false); // 수정 중엔 추가 창 닫기
  };

  // 3. 수정 저장 (Update)
  const handleSaveEdit = async () => {
    if (!editingId) return;
    if (!editItem.name.trim() || !editItem.code.trim()) {
      return alert("코드와 명칭은 필수입니다.");
    }

    try {
      setIsLoading(true);
      await actions.onUpdate(editingId, {
        code: editItem.code.trim().toUpperCase(),
        name: editItem.name.trim(),
        description: editItem.description.trim(),
        is_active: editItem.is_active,
      } as unknown as Partial<T>);

      resetEditForm();
      actions.onRefresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "수정 실패";
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. 삭제 (Delete)
  const handleDelete = async (id: number) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    try {
      setIsLoading(true);
      await actions.onDelete(id);
      actions.onRefresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "삭제 실패";
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- 반환값 (UI에서 필요한 것만 노출) ---
  return {
    // 상태 (State)
    state: {
      isLoading,
      isAdding,
      editingId,
      newItem,
      editItem,
    },
    // 유효성 검사기 (Validators)
    validators: {
      isCodeError,
      isNameError,
    },
    // 상태 변경 함수 (Setters - 입력 필드 바인딩용)
    setters: {
      setIsAdding,
      setEditingId,
      setNewItem, // 예: setNewItem({ ...newItem, name: e.target.value })
      setEditItem, // 예: setEditItem({ ...editItem, name: e.target.value })
    },
    // 액션 핸들러 (Handlers - 버튼 클릭용)
    handlers: {
      handleAdd,
      startEdit,
      handleSaveEdit,
      handleDelete,
      cancelEdit: resetEditForm,
    },
  };
}
