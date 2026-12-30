import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ToastProvider,
  useToast,
  type ToastInput
} from "@/shared/components/toast";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function ToastTrigger({
  input,
  label = "显示消息"
}: {
  input: ToastInput;
  label?: string;
}) {
  const { showToast } = useToast();
  return (
    <button type="button" onClick={() => showToast(input)}>
      {label}
    </button>
  );
}

describe("Toast", () => {
  it("默认在右下角展示消息并支持点击关闭", () => {
    const onAction = vi.fn();
    render(
      <ToastProvider>
        <ToastTrigger
          input={{
            title: "供应商已创建",
            description: "资料已保存并同步到供应商名录",
            type: "success",
            action: { label: "查看详情", onClick: onAction }
          }}
        />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "显示消息" }));

    const toast = screen.getByRole("status");
    expect(toast).toHaveTextContent("供应商已创建");
    expect(toast).toHaveTextContent("资料已保存并同步到供应商名录");
    expect(toast.closest("[data-toast-position]")).toHaveAttribute(
      "data-toast-position",
      "bottom-right"
    );

    fireEvent.click(screen.getByRole("button", { name: "查看详情" }));
    expect(onAction).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "关闭消息：供应商已创建" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("默认四秒后自动消失", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastTrigger input={{ title: "操作成功" }} />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "显示消息" }));
    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3999));
    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("每条消息可以单独设置消失时间", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastTrigger input={{ title: "短消息", duration: 1000 }} label="短消息按钮" />
        <ToastTrigger input={{ title: "默认消息" }} label="默认消息按钮" />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "短消息按钮" }));
    fireEvent.click(screen.getByRole("button", { name: "默认消息按钮" }));

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText("短消息")).not.toBeInTheDocument();
    expect(screen.getByText("默认消息")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText("默认消息")).not.toBeInTheDocument();
  });

  it("支持屏幕中上方展示且 duration 为 0 时保持显示", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastTrigger
          input={{
            title: "重要通知",
            type: "warning",
            position: "top-center",
            duration: 0
          }}
        />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "显示消息" }));

    const toast = screen.getByRole("status");
    expect(toast.closest("[data-toast-position]")).toHaveAttribute(
      "data-toast-position",
      "top-center"
    );

    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
