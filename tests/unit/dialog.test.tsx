import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "@/shared/components/dialog";

afterEach(cleanup);

describe("Dialog", () => {
  it("默认在右下角提供取消和确认按钮", () => {
    render(
      <Dialog open title="新增内容" onClose={vi.fn()} onConfirm={vi.fn()}>
        <input aria-label="名称" />
      </Dialog>
    );

    expect(screen.getByRole("dialog", { name: "新增内容" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("支持取消、确认和 Esc 关闭", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <Dialog open title="操作" onClose={onClose} onConfirm={onConfirm}>
        <p>内容</p>
      </Dialog>
    );

    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "确认" }));
    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("提交中禁用操作且阻止 Esc 关闭", () => {
    const onClose = vi.fn();
    render(
      <Dialog open pending title="处理中" onClose={onClose} onConfirm={vi.fn()}>
        <p>内容</p>
      </Dialog>
    );

    expect(screen.getByRole("button", { name: "取消" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "确认" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("打开后聚焦内容并在关闭后恢复原焦点", async () => {
    const trigger = document.createElement("button");
    trigger.textContent = "打开弹窗";
    document.body.appendChild(trigger);
    trigger.focus();
    const onClose = vi.fn();

    const { rerender } = render(
      <Dialog open title="编辑" onClose={onClose} onConfirm={vi.fn()}>
        <input aria-label="分类名称" />
      </Dialog>
    );

    await waitFor(() => expect(screen.getByLabelText("分类名称")).toHaveFocus());
    rerender(
      <Dialog open={false} title="编辑" onClose={onClose} onConfirm={vi.fn()}>
        <input aria-label="分类名称" />
      </Dialog>
    );

    expect(trigger).toHaveFocus();
    trigger.remove();
  });
});
