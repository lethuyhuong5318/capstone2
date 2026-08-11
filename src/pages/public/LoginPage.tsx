import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import Logo from "@/components/common/Logo";
import PasswordInput from "@/components/common/PasswordInput";
import { login } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

const schema = z.object({
  taiKhoan: z.string().min(1, "Vui lòng nhập tài khoản"),
  matKhau: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      console.log("DATA LOGIN:", data);

      const user = data.content;

      console.log("USER:", user);

      if (!user) {
        console.error("Không tìm thấy content trong response đăng nhập");
        return;
      }

      setAuth(
        {
          id: user.taiKhoan,
          username: user.taiKhoan,
          email: user.email,
          phone: user.soDt,
          fullName: user.hoTen,
          role: user.maLoaiNguoiDung === "QuanTri" ? "ADMIN" : "CUSTOMER",
        },
        user.accessToken,
        "",
      );

      if (user.maLoaiNguoiDung === "QuanTri") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    },
  });

  const onSubmit = (values: FormValues) => mutation.mutate(values);

  return (
    <div className="container-app flex max-w-md flex-col py-16">
      <Logo className="mb-8 justify-center" />
      <h1 className="mb-2 text-2xl font-semibold">Đăng nhập</h1>
      <p className="mb-6 rounded-md bg-surface-elevated px-3 py-2 text-xs text-text-muted">
        Demo: admin / 123456 (quản trị) hoặc huong / 123456 (khách hàng)
      </p>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <div>
          <label
            htmlFor="login-username"
            className="mb-1 block text-sm text-text-muted"
          >
            Tài khoản
          </label>
          <input
            id="login-username"
            autoComplete="username"
            aria-invalid={!!errors.taiKhoan}
            aria-describedby={
              errors.taiKhoan ? "login-username-error" : undefined
            }
            {...registerField("taiKhoan")}
            className="input"
          />
          {errors.taiKhoan && (
            <p
              id="login-username-error"
              role="alert"
              className="mt-1 text-sm text-error"
            >
              {errors.taiKhoan.message}
            </p>
          )}
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm text-text-muted">
              Mật khẩu
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-primary hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            aria-invalid={!!errors.matKhau}
            aria-describedby={
              errors.matKhau ? "login-password-error" : undefined
            }
            {...registerField("matKhau")}
          />
          {errors.matKhau && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-sm text-error"
            >
              {errors.matKhau.message}
            </p>
          )}
        </div>
        {mutation.isError && (
          <p role="alert" className="text-sm text-error">
            {mutation.error instanceof Error
              ? mutation.error.message
              : "Đăng nhập thất bại. Vui lòng thử lại."}
          </p>
        )}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-md bg-primary py-2.5 font-medium hover:bg-primary-hover disabled:opacity-60"
        >
          {mutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
      <p className="mt-4 text-sm text-text-muted">
        Chưa có tài khoản?{" "}
        <Link to="/register" className="text-primary">
          Đăng ký
        </Link>
      </p>
    </div>
  );
}
