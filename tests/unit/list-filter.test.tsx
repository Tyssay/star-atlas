import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListFilter } from "@/shared/components/list-filter";

const routerPush = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush })
}));

afterEach(() => {
  cleanup();
  routerPush.mockReset();
});

function renderFilter(activeCount = 0) {
  return render(
    <form>
      <input aria-label="关键字" name="keyword" defaultValue="" />
      <ListFilter activeCount={activeCount} clearHref="/audit">
        <input aria-label="操作人" name="actorId" />
      </ListFilter>
      <button type="button">外部操作</button>
    </form>
  );
}

describe("ListFilter", () => {
  it("以浮层展示筛选字段并提供清除与应用操作", () => {
    renderFilter(2);
    const trigger = screen.getByRole("button", { name: /筛选/ });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("2");
    expect(screen.queryByRole("dialog", { name: "高级筛选" })).not.toBeInTheDocument();

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "高级筛选" })).toBeVisible();
    expect(screen.getByLabelText("操作人")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "清除条件" })).toHaveAttribute("href", "/audit");
    expect(screen.getByRole("button", { name: "应用筛选" })).toHaveAttribute("type", "submit");
  });

  it("点击清除条件时通过软导航关闭浮层并重置表单", () => {
    renderFilter(1);
    const keyword = screen.getByLabelText("关键字");
    fireEvent.change(keyword, { target: { value: "星谱" } });
    fireEvent.click(screen.getByRole("button", { name: /筛选/ }));

    const clearLink = screen.getByRole("link", { name: "清除条件" });
    const clickEvent = createEvent.click(clearLink);
    fireEvent(clearLink, clickEvent);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(routerPush).toHaveBeenCalledTimes(1);
    expect(routerPush).toHaveBeenCalledWith("/audit");
    expect(screen.getByRole("button", { name: /筛选/ })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    expect(screen.queryByRole("dialog", { name: "高级筛选" })).not.toBeInTheDocument();
    expect(keyword).toHaveValue("");
  });

  it("按 Escape 关闭浮层并把焦点还给筛选按钮", () => {
    renderFilter();
    const trigger = screen.getByRole("button", { name: /筛选/ });
    fireEvent.click(trigger);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("点击浮层外部关闭，点击浮层内部保持打开", () => {
    renderFilter();
    const trigger = screen.getByRole("button", { name: /筛选/ });
    fireEvent.click(trigger);

    fireEvent.pointerDown(screen.getByLabelText("操作人"));
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(screen.getByRole("button", { name: "外部操作" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
