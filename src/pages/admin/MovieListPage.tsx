import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMovie } from "@/services/movieService";
import PosterPlaceholder from "@/components/common/PosterPlaceholder";
import Pagination from "@/components/common/Pagination";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useQuery } from "@tanstack/react-query";
import { fetchMovies } from "@/services/movieService";

import { CalendarDays } from "lucide-react";

import {
  createMovie,
  fetchMovieById,
  updateMovie,
  type MovieFormValues,
} from "@/services/movieService";
const PAGE_SIZE = 6;

export default function MovieListPage() {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const queryClient = useQueryClient();

  const { data: movies = [], isLoading } = useQuery({
    queryKey: ["admin-movies"],
    queryFn: fetchMovies,
  });

  const filtered = useMemo(() => {
    const kw = keyword.toLowerCase();
    return (movies ?? []).filter((m) => m.name.toLowerCase().includes(kw));
  }, [movies, keyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteMovie(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-movies"],
      });

      queryClient.invalidateQueries({
        queryKey: ["movies", "all"],
      });
    },
  });
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Quản lý phim</h1>
        <Link
          to="/admin/movies/create"
          className="rounded bg-primary px-4 py-2 text-sm hover:bg-primary-hover"
        >
          + Thêm phim
        </Link>
      </div>

      <input
        value={keyword}
        onChange={(e) => {
          setKeyword(e.target.value);
          setPage(1);
        }}
        placeholder="Tìm kiếm theo tên phim..."
        className="mb-4 w-full max-w-sm rounded border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
      />

      <div className="overflow-x-auto rounded border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-text-muted">
            <tr>
              <th className="px-4 py-3">Poster</th>
              <th className="px-4 py-3">Tên phim</th>
              <th className="px-4 py-3">Ngày khởi chiếu</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((movie) => (
              <tr
                key={movie.id}
                className="border-b border-border last:border-0"
              >
                {/* Poster */}
                <td className="px-4 py-3">
                  <div className="h-20 w-14 overflow-hidden rounded">
                    <PosterPlaceholder
                      label={movie.name}
                      src={movie.posterUrl}
                      className="h-full w-full"
                      rounded="rounded"
                    />
                  </div>
                </td>

                {/* Tên phim */}
                <td className="px-4 py-3 font-medium">{movie.name}</td>

                {/* Ngày khởi chiếu */}
                <td className="px-4 py-3 text-text-muted">
                  {movie.releaseDate}
                </td>

                {/* Trạng thái */}
                <td className="px-4 py-3">
                  {movie.isShowing ? (
                    <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-xs text-green-400">
                      Đang chiếu
                    </span>
                  ) : movie.isUpcoming ? (
                    <span className="rounded-full bg-yellow-500/10 px-2.5 py-1 text-xs text-yellow-400">
                      Sắp chiếu
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-500/10 px-2.5 py-1 text-xs text-text-muted">
                      Đã chiếu
                    </span>
                  )}
                </td>

                {/* Hành động */}
                {/* Hành động */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {/* Sửa */}
                    <Link
                      to={`/admin/movies/${movie.id}/edit`}
                      className="rounded bg-surface-elevated px-3 py-1.5 text-xs hover:text-primary"
                    >
                      Sửa
                    </Link>

                    {/* Lịch chiếu */}
                    <Link
                      to={`/admin/movies/${movie.id}/showtimes`}
                      className="flex items-center gap-1 rounded bg-surface-elevated px-3 py-1.5 text-xs hover:text-primary"
                      title="Tạo lịch chiếu"
                    >
                      <CalendarDays size={14} />
                      Lịch chiếu
                    </Link>

                    {/* Xóa */}
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Bạn có chắc chắn muốn xóa phim này không?",
                          )
                        ) {
                          deleteMutation.mutate(movie.id);
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      className="rounded-md bg-red-500 px-3 py-2 text-sm text-white"
                    >
                      {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-text-muted"
                >
                  Không tìm thấy phim.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xóa phim"
        description={`Bạn có chắc muốn xóa phim "${deleteTarget?.name}"?`}
        confirmLabel="Xóa"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
