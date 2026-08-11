import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchUsers, deleteUser } from "@/services/userService";

import Pagination from "@/components/common/Pagination";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useAuthStore } from "@/store/authStore";

const PAGE_SIZE = 8;

export default function UserListPage() {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const queryClient = useQueryClient();

  // Người đang đăng nhập
  const currentUser = useAuthStore((state) => state.user);

  // Admin lớn
  const isSuperAdmin = currentUser?.username === "admin0001";

  const { data } = useQuery({
    queryKey: ["admin-users", keyword, page],

    queryFn: () =>
      fetchUsers({
        keyword,
        page,
        pageSize: PAGE_SIZE,
      }),
  });

  useEffect(() => {
    if (!data) return;

    const totalPages = Math.max(1, Math.ceil(data.meta.total / PAGE_SIZE));

    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [data, page]);

  // ===============================
  // XỬ LÝ XÓA USER
  // ===============================

  const handleDelete = (user: { username: string; fullName: string }) => {
    if (!currentUser) {
      alert("Bạn chưa đăng nhập!");
      return;
    }

    // Admin lớn được xóa tất cả
    if (currentUser.username === "admin0001") {
      setDeleteTarget({
        id: user.username,
        name: user.fullName,
      });
      return;
    }

    // Admin thường chỉ được xóa chính mình
    if (user.username !== currentUser.username) {
      alert("Bạn không có quyền xóa tài khoản người khác!");
      return;
    }

    // Cho phép xóa chính mình
    setDeleteTarget({
      id: user.username,
      name: user.fullName,
    });
  };

  // ===============================
  // XỬ LÝ BẤM SỬA
  // ===============================

  const handleEdit = (user: {
    username: string;
    role: "CUSTOMER" | "ADMIN";
  }) => {
    // Admin lớn được sửa tất cả
    if (isSuperAdmin) {
      window.location.href = `/admin/users/${user.username}/edit`;

      return;
    }

    // Admin thường không được sửa Admin khác
    if (
      currentUser?.role === "ADMIN" &&
      user.role === "ADMIN" &&
      user.username !== currentUser.username
    ) {
      alert("Bạn không có quyền sửa admin này!");
      return;
    }

    // Được phép sửa
    window.location.href = `/admin/users/${user.username}/edit`;
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Quản lý người dùng</h1>

        <Link
          to="/admin/users/create"
          className="rounded bg-primary px-4 py-2 text-sm hover:bg-primary-hover"
        >
          + Thêm người dùng
        </Link>
      </div>

      <input
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="Tìm theo tên, tài khoản, email..."
        className="mb-4 w-full max-w-sm rounded border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
      />

      <div className="overflow-x-auto rounded border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-text-muted">
            <tr>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Tài khoản</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Mật Khẩu</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {data?.data.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium">{u.fullName}</td>

                <td className="px-4 py-3 text-text-muted">{u.username}</td>

                <td className="px-4 py-3 text-text-muted">{u.email}</td>

                <td className="px-4 py-3 text-text-muted">{u.password}</td>

                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${
                      u.role === "ADMIN"
                        ? "bg-primary/20 text-primary"
                        : "bg-surface-alt text-text-muted"
                    }`}
                  >
                    {u.role === "ADMIN" ? "Quản trị" : "Khách hàng"}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <div className="flex gap-3 text-primary">
                    <button
                      type="button"
                      onClick={() =>
                        handleEdit({
                          username: u.username,
                          role: u.role,
                        })
                      }
                      className="hover:underline"
                    >
                      Sửa
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete({
                          username: u.username,
                          fullName: u.fullName,
                        })
                      }
                      className="hover:underline"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {data?.data.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-text-muted"
                >
                  Không tìm thấy người dùng.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta.total ?? 0}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa người dùng"
        description={`Bạn có chắc muốn xóa "${deleteTarget?.name}"?`}
        confirmLabel="Xóa"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
