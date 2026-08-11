import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchMovieById } from "@/services/movieService";

import {
  fetchCinemaSystems,
  fetchCinemaGroups,
  createShowtime,
} from "@/services/showtimeService";

export default function ShowtimeFormPage() {
  const { id } = useParams();

  const movieId = Number(id);

  const navigate = useNavigate();

  const queryClient = useQueryClient();

  // =========================
  // MOVIE
  // =========================

  const { data: movie } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => fetchMovieById(movieId),
    enabled: Number.isFinite(movieId),
  });

  // =========================
  // STATE
  // =========================

  const [cinemaSystemId, setCinemaSystemId] = useState("");

  const [cinemaId, setCinemaId] = useState("");

  const [roomId, setRoomId] = useState<number | null>(null);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [time, setTime] = useState("19:00");

  const [price, setPrice] = useState(75000);

  // =========================
  // LẤY HỆ THỐNG RẠP
  // =========================

  const { data: cinemaSystems = [] } = useQuery({
    queryKey: ["cinema-systems"],
    queryFn: fetchCinemaSystems,
  });

  // =========================
  // LẤY CỤM RẠP
  // =========================

  const { data: cinemaGroups = [] } = useQuery({
    queryKey: ["cinema-groups", cinemaSystemId],
    queryFn: () => fetchCinemaGroups(cinemaSystemId),
    enabled: !!cinemaSystemId,
  });

  // =========================
  // CỤM RẠP ĐANG CHỌN
  // =========================

  const selectedGroup = cinemaGroups.find(
    (group) => group.maCumRap === cinemaId,
  );

  // =========================
  // DANH SÁCH RẠP
  // =========================

  const rooms = selectedGroup?.danhSachRap ?? [];

  // =========================
  // CREATE SHOWTIME
  // =========================

  const mutation = useMutation({
    mutationFn: () => {
      if (!cinemaSystemId) {
        throw new Error("Chưa chọn hệ thống rạp");
      }

      if (!cinemaId) {
        throw new Error("Chưa chọn cụm rạp");
      }

      if (!roomId) {
        throw new Error("Chưa chọn rạp");
      }

      // KIỂM TRA RẠP CÓ THỰC SỰ THUỘC CỤM KHÔNG
      const validRoom = rooms.find(
        (room) => Number(room.maRap) === Number(roomId),
      );

      if (!validRoom) {
        throw new Error(`Rạp ${roomId} không thuộc cụm ${cinemaId}`);
      }

      console.log("===== CHECK TRƯỚC KHI TẠO =====");
      console.log("Hệ thống:", cinemaSystemId);
      console.log("Cụm:", cinemaId);
      console.log("Rạp:", roomId);
      console.log("Tên rạp:", validRoom.tenRap);

      return createShowtime({
        movieId,
        cinemaSystemId,
        cinemaId,
        roomId: Number(roomId),
        date,
        time,
        price,
      });
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["showtimes", movieId],
      });

      alert("Tạo lịch chiếu thành công!");
    },

    onError: (error: any) => {
      console.error("LỖI TẠO LỊCH:", error.response?.data || error);

      alert(
        error.response?.data?.content ||
          error.message ||
          "Tạo lịch chiếu thất bại",
      );
    },
  });

  // =========================
  // UI
  // =========================

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">Tạo lịch chiếu</h1>

      <p className="mb-4 text-sm text-text-muted">
        Phim: {movie?.name ?? `#${movieId}`}
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="grid max-w-xl gap-4 rounded border border-border bg-surface p-5"
      >
        {/* HỆ THỐNG RẠP */}

        <div>
          <label className="mb-1 block text-sm text-text-muted">
            Hệ thống rạp
          </label>

          <select
            className="input"
            value={cinemaSystemId}
            onChange={(e) => {
              setCinemaSystemId(e.target.value);

              setCinemaId("");

              setRoomId(null);
            }}
          >
            <option value="">-- Chọn hệ thống rạp --</option>

            {cinemaSystems.map((system) => (
              <option key={system.maHeThongRap} value={system.maHeThongRap}>
                {system.tenHeThongRap}
              </option>
            ))}
          </select>
        </div>

        {/* CỤM RẠP */}

        <div>
          <label className="mb-1 block text-sm text-text-muted">Cụm rạp</label>

          <select
            className="input"
            value={cinemaId}
            disabled={!cinemaSystemId}
            onChange={(e) => {
              setCinemaId(e.target.value);

              setRoomId(null);
            }}
          >
            <option value="">-- Chọn cụm rạp --</option>

            {cinemaGroups.map((group) => (
              <option key={group.maCumRap} value={group.maCumRap}>
                {group.tenCumRap}
              </option>
            ))}
          </select>
        </div>

        {/* RẠP */}

        <div>
          <label className="mb-1 block text-sm text-text-muted">Rạp</label>

          <select
            className="input"
            value={roomId ?? ""}
            disabled={!cinemaId}
            onChange={(e) => {
              const value = Number(e.target.value);

              setRoomId(value);
            }}
          >
            <option value="">-- Chọn rạp --</option>

            {rooms.map((room) => (
              <option key={room.maRap} value={room.maRap}>
                {room.tenRap} - {room.maRap}
              </option>
            ))}
          </select>
        </div>

        {/* NGÀY + GIỜ */}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm text-text-muted">
              Ngày chiếu
            </label>

            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-text-muted">
              Giờ chiếu
            </label>

            <input
              type="time"
              className="input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>

        {/* GIÁ */}

        <div>
          <label className="mb-1 block text-sm text-text-muted">Giá vé</label>

          <input
            type="number"
            className="input"
            value={price}
            min={75000}
            step={1000}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </div>

        {/* BUTTON */}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={
              mutation.isPending || !cinemaSystemId || !cinemaId || !roomId
            }
            className="rounded bg-primary px-5 py-2 text-sm font-medium hover:bg-primary-hover disabled:opacity-50"
          >
            {mutation.isPending ? "Đang tạo..." : "Tạo lịch chiếu"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/movies")}
            className="rounded bg-surface-alt px-5 py-2 text-sm"
          >
            Quay lại
          </button>
        </div>
      </form>
    </div>
  );
}
