"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  UserRound
} from "lucide-react";
import {
  loginCredentialsSchema,
  loginErrorResponseSchema
} from "@/modules/auth/schemas/login";

type FieldName = "username" | "password";
type FieldErrors = Partial<Record<FieldName, string>>;

interface FormNotice {
  code: string;
  title: string;
  message: string;
}

function presentLoginError(code: string, message: string): Pick<FormNotice, "title" | "message"> {
  if (code === "INVALID_CREDENTIALS") {
    return {
      title: "用户名或密码不正确",
      message: "请检查输入内容后重试。连续登录失败次数过多时，系统会暂时限制登录。"
    };
  }
  if (code === "TOO_MANY_ATTEMPTS") {
    return { title: "登录尝试过于频繁", message };
  }
  if (code === "ACCOUNT_DISABLED") {
    return { title: "账号无法登录", message };
  }
  return { title: "登录未成功", message: message || "请稍后重试，或联系系统管理员。" };
}

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formNotice, setFormNotice] = useState<FormNotice | null>(null);
  const [pending, setPending] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function focusFirstInvalid(errors: FieldErrors) {
    if (errors.username) {
      usernameRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordRef.current?.focus();
    }
  }

  function validateField(field: FieldName) {
    const validation = loginCredentialsSchema.safeParse({ username, password });
    if (validation.success) {
      clearFieldError(field);
      return;
    }
    const issue = validation.error.issues.find((item) => item.path[0] === field);
    if (!issue) {
      clearFieldError(field);
      return;
    }
    setFieldErrors((current) => ({ ...current, [field]: issue.message }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;

    setFormNotice(null);
    const validation = loginCredentialsSchema.safeParse({ username, password });
    if (!validation.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[0];
        if ((field === "username" || field === "password") && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      focusFirstInvalid(nextErrors);
      return;
    }

    setFieldErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data)
      });
      if (!response.ok) {
        const payload: unknown = await response.json().catch(() => null);
        const parsedResponse = loginErrorResponseSchema.safeParse(payload);
        if (parsedResponse.success) {
          const serverError = parsedResponse.data.error;
          const serverFieldErrors: FieldErrors = {};
          for (const field of ["username", "password"] as const) {
            const message = serverError.fields?.[field];
            if (message) serverFieldErrors[field] = message;
          }
          if (serverFieldErrors.username || serverFieldErrors.password) {
            setFieldErrors(serverFieldErrors);
            focusFirstInvalid(serverFieldErrors);
            return;
          }
          setFormNotice({
            code: serverError.code,
            ...presentLoginError(serverError.code, serverError.message)
          });
          if (serverError.code === "INVALID_CREDENTIALS") {
            usernameRef.current?.focus();
          }
          return;
        }
        setFormNotice({
          code: response.status === 429 ? "TOO_MANY_ATTEMPTS" : "UNKNOWN",
          ...presentLoginError(
            response.status === 429 ? "TOO_MANY_ATTEMPTS" : "UNKNOWN",
            "服务暂时无法完成登录，请稍后重试。"
          )
        });
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setFormNotice({
        code: "NETWORK_ERROR",
        title: "无法连接服务",
        message: "请检查网络连接或本地服务状态后重试。"
      });
    } finally {
      setPending(false);
    }
  }

  const credentialsInvalid = formNotice?.code === "INVALID_CREDENTIALS";
  const usernameError = fieldErrors.username;
  const passwordError = fieldErrors.password;
  const usernameDescription = usernameError
    ? "login-username-error"
    : credentialsInvalid
      ? "login-form-error"
      : undefined;
  const passwordDescription = passwordError
    ? "login-password-error"
    : credentialsInvalid
      ? "login-form-error"
      : undefined;

  return (
    <form className="mt-7 space-y-4" onSubmit={submit} noValidate>
      <div>
        <label htmlFor="login-username" className="mb-1.5 block text-[13px] font-medium text-slate-700">
          用户名
        </label>
        <div className="relative">
          <UserRound
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="login-username"
            ref={usernameRef}
            className="input h-11 pl-10 text-sm"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={50}
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              clearFieldError("username");
              setFormNotice(null);
            }}
            onBlur={() => validateField("username")}
            placeholder="请输入用户名"
            enterKeyHint="next"
            aria-invalid={usernameError || credentialsInvalid ? true : undefined}
            aria-describedby={usernameDescription}
            required
          />
        </div>
        {usernameError ? (
          <p
            id="login-username-error"
            className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-red-700"
          >
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{usernameError}</span>
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-[13px] font-medium text-slate-700">
          密码
        </label>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="login-password"
            ref={passwordRef}
            className="input h-11 pl-10 pr-11 text-sm"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={200}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearFieldError("password");
              setFormNotice(null);
            }}
            onBlur={() => validateField("password")}
            placeholder="请输入密码"
            enterKeyHint="go"
            aria-invalid={passwordError || credentialsInvalid ? true : undefined}
            aria-describedby={passwordDescription}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label={showPassword ? "隐藏密码" : "显示密码"}
            aria-pressed={showPassword}
            aria-controls="login-password"
            title={showPassword ? "隐藏密码" : "显示密码"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
        {passwordError ? (
          <p
            id="login-password-error"
            className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-red-700"
          >
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{passwordError}</span>
          </p>
        ) : null}
      </div>
      {formNotice ? (
        <div
          id="login-form-error"
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-red-900 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-100"
        >
          <CircleAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-300"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold leading-5">{formNotice.title}</p>
            <p className="mt-0.5 text-xs leading-5 text-red-700 dark:text-red-200/80">
              {formNotice.message}
            </p>
          </div>
        </div>
      ) : null}
      <button
        className="btn-primary mt-2 min-h-10 w-full text-sm"
        type="submit"
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        )}
        {pending ? "正在验证…" : "登录工作区"}
      </button>
    </form>
  );
}
