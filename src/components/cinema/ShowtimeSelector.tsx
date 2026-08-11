import { useNavigate } from "react-router-dom";

import type { Showtime } from "@/services/showtimeService";

interface Props {
  showtimes: Showtime[];
  selectedDate: string;
}

export default function ShowtimeSelector({
  showtimes,
  selectedDate,
}: Props) {
  const navigate = useNavigate();

  console.log("SHOWTIMES NHẬN ĐƯỢC:", showtimes);
  console.log("NGÀY ĐANG CHỌN:", selectedDate);

  const visibleShowtimes = showtimes.filter((showtime) => {
    if (!showtime?.ngayChieuGioChieu) {
      return false;
    }

    const date =
      showtime.ngayChieuGioChieu.split("T")[0];

    return date === selectedDate;
  });

  if (visibleShowtimes.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-surface p-4 text-sm text-text-muted">
        Không có suất chiếu trong ngày này.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="mb-3 text-sm font-semibold text-primary">
        Suất chiếu
      </p>

      <div className="flex flex-wrap gap-2">
        {visibleShowtimes.map((showtime) => {
          const time =
            showtime.ngayChieuGioChieu
              ?.split("T")[1]
              ?.slice(0, 5);

          return (
            <button
              key={showtime.maLichChieu}
              type="button"
              onClick={() =>
                navigate(
                  `/booking/${showtime.maLichChieu}`
                )
              }
              className="flex flex-col items-center rounded-md border border-border px-4 py-2 text-sm transition hover:border-primary hover:text-primary"
            >
              <span>
                {time}
              </span>

              <span className="text-[10px] text-text-muted">
                {showtime.tenRap}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}