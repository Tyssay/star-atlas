export const AUDIT_ENTITY_TYPES = [
  ["", "全部对象"],
  ["supplier", "供应商"],
  ["contact", "联系人"],
  ["address", "地址"],
  ["qualification", "资质"],
  ["rating", "评级"],
  ["file", "附件"],
  ["category", "分类"],
  ["user", "用户"],
  ["auth", "登录认证"],
  ["session", "登录会话"]
] as const;

export const AUDIT_ACTION_OPTIONS = [
  ["", "全部动作"],
  ["login_success", "登录成功"],
  ["login_failed", "登录失败"],
  ["login_denied", "登录被拒绝"],
  ["logout", "退出登录"],
  ["supplier_created", "新增供应商"],
  ["supplier_updated", "修改供应商"],
  ["supplier_deleted", "停用/删除供应商"],
  ["supplier_restored", "恢复供应商"],
  ["rating_created", "新增评级"],
  ["contact_created", "新增联系人"],
  ["contact_updated", "修改联系人"],
  ["contact_deleted", "删除联系人"],
  ["address_created", "新增地址"],
  ["address_updated", "修改地址"],
  ["address_deleted", "删除地址"],
  ["qualification_created", "新增资质"],
  ["qualification_updated", "修改资质"],
  ["qualification_deleted", "删除资质"],
  ["file_uploaded", "上传附件"],
  ["file_deleted", "删除附件"],
  ["category_created", "新增分类"],
  ["category_updated", "修改分类"],
  ["category_deleted", "删除分类"],
  ["user_created", "创建用户"],
  ["user_updated", "修改用户"],
  ["user_password_reset", "重置密码"],
  ["suppliers_imported", "导入供应商"],
  ["suppliers_exported", "导出供应商"]
] as const;

export const AUDIT_ENTITY_LABELS: Record<string, string> = Object.fromEntries(
  AUDIT_ENTITY_TYPES
);

export const AUDIT_ACTION_LABELS: Record<string, string> = Object.fromEntries(
  AUDIT_ACTION_OPTIONS
);
