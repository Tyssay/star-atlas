import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ConfirmProvider,
  useConfirm,
  type ConfirmOptions
} from "@/shared/components/confirm-dialog";

afterEach(cleanup);

function ConfirmTrigger({
  options,
  onResult
}: {
  options: ConfirmOptions;
  onResult: (confirmed: boolean) => void;
}) {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={async () => onResult(await confirm(options))}
    >
      打开确认弹窗
    </button>
  );
}

describe("ConfirmProvider", () => {
  it("使用共享弹窗完成危险操作确认", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <ConfirmTrigger
          options={{
            title: "删除分类",
            description: "确认删除分类“服装”？此操作不可撤销。",
            confirmTone: "danger"
          }}
          onResult={onResult}
        />
      </ConfirmProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "打开确认弹窗" }));

    expect(screen.getByRole("dialog", { name: "删除分类" })).toHaveTextContent(
      "确认删除分类“服装”？此操作不可撤销。"
    );
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认" })).toHaveClass("btn-danger");

    fireEvent.click(screen.getByRole("button", { name: "确认" }));

    await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("取消和 Esc 都会返回 false", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <ConfirmTrigger
          options={{
            title: "停用供应商档案",
            description: "确认停用并删除该供应商档案吗？"
          }}
          onResult={onResult}
        />
      </ConfirmProvider>
    );

    const trigger = screen.getByRole("button", { name: "打开确认弹窗" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    await waitFor(() => expect(onResult).toHaveBeenLastCalledWith(false));

    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(onResult).toHaveBeenLastCalledWith(false));
    expect(onResult).toHaveBeenCalledTimes(2);
  });
});
