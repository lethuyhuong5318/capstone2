import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createUser,
  fetchUserById,
  updateUser,
  type UserFormValues,
} from "@/services/userService";

import { useAuthStore } from "@/store/authStore";

const schema = z.object({
  fullName: z.string().min(1, "Vui lòng nhập họ tên"),
  username: z.string().min(3, "Tài khoản tối thiểu 3 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  phone: z.string().min(9, "Số điện thoại không hợp lệ"),
  role: z.enum(["CUSTOMER", "ADMIN"]),
});

export default function UserFormPage() {
  const { id } = useParams();
  const username = id;

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Người đang đăng nhập
  const currentUser = useAuthStore((state) => state.user);

  const {
    data: existing,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["user", username],
    queryFn: () => fetchUserById(username!),
    enabled: !!username,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      username: "",
      email: "",
      phone: "",
      role: "CUSTOMER",
    },
  });

  // Đổ dữ liệu user vào form
  useEffect(() => {
    if (existing) {
      reset({
        fullName: existing.fullName,
        username: existing.username,
        email: existing.email,
        phone: existing.phone,
        role: existing.role,
      });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (values: UserFormValues) => {
      if (username) {
        return updateUser(username, values);
      }

      return createUser(values);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-users"],
      });

      alert("Cập nhật người dùng thành công!");

      navigate("/admin/users");
    },

    onError: (error: any) => {
      console.error("UPDATE USER ERROR:", error);

      const message =
        error?.response?.data?.content ||
        error?.response?.data?.message ||
        "Có lỗi xảy ra khi cập nhật người dùng.";

      alert(message);
    },
  });

  const onSubmit = (values: UserFormValues) => {
    if (!currentUser) {
      alert("Bạn chưa đăng nhập!");
      return;
    }

    // Admin lớn admin0001 được sửa tất cả
    if (currentUser.username === "admin0001") {
      mutation.mutate(values);
      return;
    }

    // Admin thường không được sửa Admin khác
    if (
      currentUser.role === "ADMIN" &&
      existing?.role === "ADMIN" &&
      username !== currentUser.username
    ) {
      alert("Bạn không có quyền sửa admin này!");
      return;
    }

    // Cho phép sửa bản thân hoặc sửa khách hàng
    mutation.mutate(values);
  };

  if (username && isLoading) {
    return (
      <div className="p-5">
        Đang tải thông tin người dùng...
      </div>
    );
  }

  if (username && isError) {
    return (
      <div className="p-5 text-error">
        Không tìm thấy người dùng.
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">
        {username
          ? `Sửa người dùng ${username}`
          : "Thêm người dùng mới"}
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid max-w-xl gap-4 rounded border border-border bg-surface p-5"
      >
        <FormField
          label="Họ tên"
          error={errors.fullName?.message}
        >
          <input
            {...register("fullName")}
            className="input"
          />
        </FormField>

        <FormField
          label="Tài khoản"
          error={errors.username?.message}
        >
          <input
            {...register("username")}
            className="input"
            disabled={!!username}
          />
        </FormField>

        <FormField
          label="Email"
          error={errors.email?.message}
        >
          <input
            type="email"
            {...register("email")}
            className="input"
          />
        </FormField>

        <FormField
          label="Số điện thoại"
          error={errors.phone?.message}
        >
          <input
            type="tel"
            {...register("phone")}
            className="input"
          />
        </FormField>

        <FormField
          label="Vai trò"
          error={errors.role?.message}
        >
          <select
            {...register("role")}
            className="input"
          >
            <option value="CUSTOMER">
              Khách hàng
            </option>

            <option value="ADMIN">
              Quản trị
            </option>
          </select>
        </FormField>

        {mutation.isError && (
          <p className="text-sm text-error">
            Không thể cập nhật người dùng.
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded bg-primary px-5 py-2 text-sm font-medium hover:bg-primary-hover disabled:opacity-50"
          >
            {mutation.isPending
              ? "Đang lưu..."
              : "Lưu"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="rounded bg-surface-alt px-5 py-2 text-sm"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-text-muted">
        {label}
      </span>

      {children}

      {error && (
        <span
          role="alert"
          className="mt-1 block text-xs text-error"
        >
          {error}
        </span>
      )}
    </label>
  );
}